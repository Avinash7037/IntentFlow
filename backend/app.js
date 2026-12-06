import express from 'express';
import pino from 'pino';
const logger = pino({ redact: ['password', 'token', 'authorization', 'cookie'] });
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import { z } from 'zod';
import { openStore } from './storage.js';
import { allowed, requirePerm, rolePermissions, safeUser, fail, id } from './auth.js';
import { interpret, intentSchema } from './engine/interpret.js';
import { engine, publicRun } from './engine/runner.js';
import { commerceRegistry } from './actions.js';
import { bind, onComplete } from './bind.js';
import { safeRows, searchProducts, summary, product, setCartQuantity } from './commerce.js';
import { digest } from './reports.js';

const cookies = (s) => Object.fromEntries((s || '').split(';').map((c) => c.trim().split('=')));
const objectiveSchema = z.string().trim().min(2).max(1800);
const slim = (w) => ({
  id: w.id,
  objective: w.objective,
  status: w.status,
  created: w.created,
  finished: w.finished,
  actions: w.steps.length,
  verified: w.index,
  intent: w.intent?.goals,
  provider: w.provider,
  cost: w.plan?.cost,
  owner: w.owner,
});
export async function createApplication(options = {}) {
  const prod = process.env.NODE_ENV === 'production',
    demo = !prod && (options.demo ?? process.env.DEMO_MODE !== 'false');
  if (
    prod &&
    (!process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32 ||
      !process.env.MONGODB_URI ||
      !process.env.CLIENT_URL)
  )
    throw Error(
      'Production requires MONGODB_URI, CLIENT_URL and a JWT_SECRET of at least 32 characters.',
    );
  const configuredOrigin = URL.parse(process.env.CLIENT_URL || '')?.origin;
  if (prod && (!configuredOrigin?.startsWith('https://') ||
      ![configuredOrigin, configuredOrigin + '/'].includes(process.env.CLIENT_URL)))
    throw Error('CLIENT_URL must be a public HTTPS origin.');
  const secret = process.env.JWT_SECRET || randomBytes(48).toString('hex'),
    store =
      options.store ||
      (await openStore({ file: process.env.DATABASE_FILE, uri: process.env.MONGODB_URI, demo }));
  if (prod && (await store.read()).users.some((u) => u.email.endsWith('@intentflow.demo'))) {
    await store.close();
    throw Error('Choose a production database without seeded demo accounts.');
  }
  const app = express(),
    http = createServer(app),
    io = new Server(http, { serveClient: false, maxHttpBufferSize: 8192 });
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'script-src': ["'self'"],
          'style-src': ["'self'", "'unsafe-inline'"],
          'img-src': ["'self'", 'data:'],
          'upgrade-insecure-requests': prod ? [] : null,
        },
      },
    }),
  );
  const isolatedBrowserSuite =
    process.env.NODE_ENV === 'test' &&
    process.env.DATABASE_FILE === ':memory:' &&
    !process.env.MONGODB_URI;
  const throttleMessage = { error: 'Too many requests. Please wait a minute and try again.' };
  app.use(
    '/api',
    rateLimit({
      windowMs: 60000,
      limit: isolatedBrowserSuite ? 2000 : 400,
      message: throttleMessage,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
    }),
  );
  app.use(
    '/api/auth',
    rateLimit({
      windowMs: 60000,
      limit: isolatedBrowserSuite ? 375 : 75,
      message: throttleMessage,
    }),
  );
  app.use(express.json({ limit: '32kb' }));
  app.use('/api', (req, res, next) => {
    req.trace = randomUUID();
    res.set('X-Request-ID', req.trace);
    res.set('Cache-Control', 'no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const origin = req.get('origin');
      if (origin && origin !== configuredOrigin && (prod || URL.parse(origin)?.host !== req.get('host')))
        return res.status(403).json({ error: 'Cross-origin write blocked.' });
      if (!req.is('application/json')) return res.status(415).json({ error: 'Expected JSON.' });
    }
    next();
  });
  function verify(token) {
    try {
      return jwt.verify(token, secret, { algorithms: ['HS256'], issuer: 'intentflow' });
    } catch {
      fail('Your session has expired. Sign in again.', 401);
    }
  }
  async function userFor(token) {
    const claims = verify(token),
      db = await store.read();
    const u = db.users.find((u) => u.id === claims.sub && u.active);
    if (
      !u ||
      !db.sessions.some((s) => s.id === claims.sid && s.owner === u.id && s.until > Date.now())
    )
      fail('Session is no longer active.', 401);
    return { u, db, claims };
  }
  const cookieOptions = { httpOnly: true, secure: prod, sameSite: 'strict', path: '/' };
  function access(res, owner, sid) {
    res.cookie(
      'if_access',
      jwt.sign({ sid }, secret, { subject: owner, issuer: 'intentflow', expiresIn: '30m' }),
      { ...cookieOptions, maxAge: 1800000 },
    );
  }
  async function login(res, u, previous) {
    const refresh = randomBytes(40).toString('hex'),
      sid = id('SES');
    await store.change((db) => {
      db.sessions = db.sessions.filter(
        (s) => s.until > Date.now() && s.hash !== digest(previous || ''),
      );
      db.sessions.push({
        id: sid,
        owner: u.id,
        hash: digest(refresh),
        until: Date.now() + 7 * 86400000,
      });
    });
    access(res, u.id, sid);
    res.cookie('if_refresh', refresh, { ...cookieOptions, maxAge: 7 * 86400000 });
    return res.json(safeUser(u));
  }
  app.get('/api/health', (req, res) =>
    res.json({
      status: 'ok',
      demo,
      provider: process.env.AI_PROVIDER || 'demo',
      storage: process.env.MONGODB_URI ? 'MongoDB' : 'SQLite',
    }),
  );
  app.post('/api/auth/demo', async (req, res) => {
    if (!demo) fail('Demo access is disabled.', 403);
    const role = z
      .enum(['administrator', 'customer', 'employee', 'manager'])
      .parse(req.body.role || 'administrator');
    const u = (await store.read()).users.find(
      (u) => u.email === role + '@intentflow.demo' && u.active,
    );
    if (!u) fail('Demo account unavailable.', 404);
    return login(res, u, cookies(req.headers.cookie).if_refresh);
  });
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = z
      .object({ email: z.string().email(), password: z.string().min(1).max(128) })
      .parse(req.body);
    const u = (await store.read()).users.find((u) => u.email === email.toLowerCase() && u.active);
    if (!u || !(await bcrypt.compare(password, u.password)))
      fail('Incorrect email or password.', 401);
    return login(res, u, cookies(req.headers.cookie).if_refresh);
  });
  app.post('/api/auth/register', async (req, res) => {
    const p = z
      .object({
        name: z.string().trim().min(2).max(80),
        email: z.string().email().max(200),
        password: z.string().min(10).max(72),
      })
      .strict()
      .parse(req.body);
    const password = await bcrypt.hash(p.password, 12);
    const u = await store.change((db) => {
      if (db.users.some((u) => u.email === p.email.toLowerCase()))
        fail('Email is already registered.', 409);
      const u = {
        id: id('USR'),
        name: p.name,
        email: p.email.toLowerCase(),
        password,
        role: 'customer',
        active: true,
        denied: [],
        addresses: [],
        wishlist: [],
        cart: {},
        context: {},
      };
      db.users.push(u);
      return u;
    });
    return login(res, u, cookies(req.headers.cookie).if_refresh);
  });
  app.post('/api/auth/refresh', async (req, res) => {
    const token = cookies(req.headers.cookie).if_refresh;
    if (!token) fail('Sign in to continue.', 401);
    const next = randomBytes(40).toString('hex');
    const s = await store.change((db) => {
      const s = db.sessions.find(
        (s) =>
          s.hash === digest(token) &&
          s.until > Date.now() &&
          db.users.some((u) => u.id === s.owner && u.active),
      );
      if (!s) fail('Session expired.', 401);
      s.hash = digest(next);
      return s;
    });
    access(res, s.owner, s.id);
    res.cookie('if_refresh', next, { ...cookieOptions, maxAge: s.until - Date.now() });
    res.json({ ok: true });
  });
  app.post('/api/auth/logout', async (req, res) => {
    const refresh = cookies(req.headers.cookie).if_refresh;
    await store.change((db) => {
      db.sessions = db.sessions.filter((s) => s.hash !== digest(refresh || ''));
    });
    res
      .clearCookie('if_access', cookieOptions)
      .clearCookie('if_refresh', cookieOptions)
      .json({ ok: true });
  });
  app.use('/api', async (req, res, next) => {
    Object.assign(req, await userFor(cookies(req.headers.cookie).if_access));
    next();
  });
  io.use(async (socket, next) => {
    try {
      const { u, claims } = await userFor(cookies(socket.request.headers.cookie).if_access);
      socket.data.owner = u.id;
      socket.data.sid = claims.sid;
      socket.data.until = claims.exp * 1000;
      next();
    } catch {
      next(Error('Authentication required'));
    }
  });
  io.on('connection', (socket) => socket.join(socket.data.owner));
  const runner = engine({
    store,
    registry: commerceRegistry,
    bind,
    onComplete,
    update: async (owner, w) => {
      const subscribers = [...io.sockets.sockets.values()].filter(
        (socket) => socket.data.owner === owner,
      );
      if (!subscribers.length) return;
      try {
        const db = await store.read(),
          active = db.users.some((u) => u.id === owner && u.active);
        for (const socket of subscribers) {
          const valid =
            active &&
            socket.data.until > Date.now() &&
            db.sessions.some(
              (s) => s.id === socket.data.sid && s.owner === owner && s.until > Date.now(),
            );
          if (valid) socket.emit('workflow', { id: w.id, status: w.status });
          else socket.disconnect(true);
        }
      } catch {
        logger.warn('Workflow notification deferred.');
      }
    },
  });
  const history = (req) =>
    req.db.workflows.filter((w) => w.owner === req.u.id || allowed(req.u, 'audit:read'));
  app.get('/api/auth/me', (req, res) => res.json(safeUser(req.u)));
  app.get('/api/workspace', (req, res) =>
    res.json({
      ...safeRows(req.db, req.u),
      me: safeUser(req.u),
      history: history(req).map(slim),
      provider: process.env.AI_PROVIDER || 'demo',
      demo,
      permissions: rolePermissions,
    }),
  );
  app.get('/api/analytics', (req, res) => {
    requirePerm(req.u, 'analytics:read');
    res.json(summary(req.db, String(req.query.period || '30')));
  });
  app.post('/api/visits', async (req, res) => {
    const page = z
      .enum([
        'workspace',
        'library',
        'history',
        'impact',
        'analytics',
        'products',
        'inventory',
        'orders',
        'payments',
        'reports',
        'suppliers',
        'team',
        'catalog',
        'cart',
        'wishlist',
        'profile',
        'guide',
        'welcome',
      ])
      .parse(req.body.page);
    await store.change((db) => {
      const u = db.users.find((u) => u.id === req.u.id);
      u.visits ??= {};
      u.visits[page] = (u.visits[page] || 0) + 1;
    });
    res.json({ ok: true });
  });
  app.get('/api/evaluation', (req, res) => {
    const ws = history(req),
      events = ws.flatMap((w) => w.events);
    const users = allowed(req.u, 'audit:read') ? req.db.users : [req.u];
    const pages = users.reduce(
      (n, u) => n + Object.values(u.visits || {}).reduce((s, c) => s + c, 0),
      0,
    );
    res.json({
      pages,
      workflows: ws.length,
      completed: ws.filter((w) => w.status === 'Completed').length,
      denied: ws.filter((w) => w.status === 'Denied').length,
      actions: events.filter((e) => e.type === 'action').length,
      interactions: ws.reduce((s, w) => s + w.interactions, 0),
      verified: events.filter((e) => e.verified).length,
      recoveries: events.filter((e) => e.type === 'recovery').length,
      planningMs: ws.reduce((s, w) => s + (w.planningMs || 0), 0),
      executionMs: events.reduce((s, e) => s + (e.durationMs || 0), 0),
      tokens: ws.reduce((s, w) => s + (w.tokens || 0), 0),
    });
  });
  app.get('/api/products', (req, res) => {
    requirePerm(req.u, 'products:read');
    const rows = searchProducts(req.db, { category: req.query.category, query: req.query.q });
    const page = Math.max(1, Number(req.query.page) || 1);
    res.json({ items: rows.slice((page - 1) * 24, page * 24), total: rows.length, page });
  });
  app.get('/api/products/:id', (req, res) => {
    requirePerm(req.u, 'products:read');
    const p = product(req.db, req.params.id);
    if (!p || p.archived) fail('Product unavailable.', 404);
    res.json(p);
  });
  app.get('/api/:resource', (req, res, next) => {
    const resources = {
      orders: 'orders',
      cart: 'cart',
      wishlist: 'wishlist',
      restocking: 'restocks',
      suppliers: 'suppliers',
      inventory: 'products',
      payments: 'payments',
      refunds: 'refunds',
      reports: 'reports',
      users: 'users',
      categories: 'categories',
    };
    if (!Object.hasOwn(resources, req.params.resource)) return next();
    const perms = {
      payments: 'payments:read',
      inventory: 'inventory:read',
      restocking: 'inventory:read',
      users: 'users:manage',
      suppliers: 'suppliers:read',
      reports: 'reports:generate',
    };
    if (perms[req.params.resource]) requirePerm(req.u, perms[req.params.resource]);
    res.json(safeRows(req.db, req.u)[resources[req.params.resource]]);
  });
  app.post('/api/account/:action', async (req, res) => {
    const out = await store.change((db) => {
      const u = db.users.find((u) => u.id === req.u.id);
      requirePerm(u, req.params.action === 'profile' ? 'profile:update' : 'cart:update');
      if (req.params.action === 'profile') {
        const p = z
          .object({
            name: z.string().trim().min(2).max(80),
            addresses: z.array(z.string().trim().min(3).max(350)).max(10),
          })
          .strict()
          .parse(req.body);
        Object.assign(u, p);
        return safeUser(u);
      }
      const p = product(db, z.string().parse(req.body.id));
      if (!p) fail('Product not found.', 404);
      if (req.params.action === 'wishlist') {
        u.wishlist = u.wishlist.includes(p.id)
          ? u.wishlist.filter((i) => i !== p.id)
          : [...u.wishlist, p.id];
        return u.wishlist;
      }
      if (req.params.action === 'cart') {
        const q = z.number().int().min(0).max(100).parse(req.body.quantity);
        return setCartQuantity(u, p, q);
      }
      fail('Action unavailable.', 404);
    });
    res.json(out);
  });
  app.post('/api/intents/interpret', async (req, res) =>
    res.json(
      await interpret(objectiveSchema.parse(req.body.objective), {
        page: req.body.page,
        hasContext: !!req.u.context.products,
      }),
    ),
  );
  app.post('/api/workflows/plan', async (req, res) => {
    const objective = objectiveSchema.parse(req.body.objective),
      p = req.body.intent
        ? { intent: intentSchema.parse(req.body.intent), provider: 'Manual' }
        : await interpret(objective, { page: req.body.page, hasContext: !!req.u.context.products });
    if (req.body.scope) {
      const scope = z
        .object({
          productIds: z.array(z.string().max(50)).max(112).optional(),
          category: z.string().max(80).optional(),
          query: z.string().max(100).optional(),
          paymentId: intentSchema.shape.paymentId,
        })
        .strict()
        .parse(req.body.scope);
      if (p.intent?.goals.includes('paymentDiagnosis') && !p.intent.paymentId && scope.paymentId)
        p.intent.paymentId = scope.paymentId;
      if (p.intent?.reuse) {
        if (scope.productIds?.length) p.intent.productIds = scope.productIds;
        else if (scope.category || scope.query)
          Object.assign(p.intent, { category: scope.category, query: scope.query, reuse: false });
      }
    }
    const timezone = z
      .string()
      .max(80)
      .parse(req.body.timezone || 'Asia/Kolkata');
    try {
      new Intl.DateTimeFormat('en', { timeZone: timezone });
    } catch {
      fail('Invalid timezone.');
    }
    res.json(
      await runner.create({
        owner: req.u.id,
        session: req.claims.sid,
        objective,
        ...p,
        timezone,
        page: z
          .string()
          .max(80)
          .parse(req.body.page || 'Workspace'),
        key: req.body.key ? z.string().max(100).parse(req.body.key) : undefined,
        payload: req.body.payload,
        inject: demo && req.body.inject === true,
      }),
    );
  });
  app.get('/api/workflows/history', (req, res) => res.json(history(req).map(slim)));
  app.get('/api/workflows/:id{/:section}', (req, res) => {
    const w = history(req).find((w) => w.id === req.params.id);
    if (!w) fail('Workflow unavailable.', 404);
    res.json(req.params.section === 'actions' ? w.events : publicRun(w));
  });
  app.post('/api/workflows/execute', async (req, res) =>
    res.json(await runner.respond(req.u.id, req.body.id, 'execute')),
  );
  app.post('/api/workflows/:id/:op', async (req, res) => {
    const op = z
      .enum(['execute', 'approve', 'reject', 'clarify', 'retry', 'pause', 'cancel'])
      .parse(req.params.op);
    const b = { choice: req.body.choice, token: req.body.token };
    if (op === 'clarify' && req.body.text)
      b.intent = (await interpret(objectiveSchema.parse(req.body.text))).intent;
    res.json(await runner.respond(req.u.id, req.params.id, op, b));
  });
  app.get('/api/reports/:id{/:op}', (req, res) => {
    requirePerm(req.u, 'reports:generate');
    const r = req.db.reports.find(
      (r) => r.id === req.params.id && (r.owner === req.u.id || allowed(req.u, 'audit:read')),
    );
    if (!r) fail('Report unavailable.', 404);
    if (req.params.op === 'download')
      return res
        .attachment(r.id + '.' + r.format.toLowerCase())
        .type(r.format === 'PDF' ? 'application/pdf' : 'text/csv')
        .send(Buffer.from(r.file, 'base64'));
    const { file, ...data } = r;
    res.json(data);
  });
  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint unavailable.' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.issues ? 400 : err.status || 500;
    res.status(status).json({
      error: err.issues
        ? err.issues.map((i) => i.path.join('.') + ' ' + i.message).join(', ')
        : status >= 500
          ? 'The service could not finish this request.'
          : err.message,
      requestId: req.trace,
    });
    if (status >= 500)
      logger.error({ requestId: req.trace, errorType: err.name }, 'Request failed');
  });
  return {
    app,
    http,
    io,
    store,
    runner,
    demo,
    close: async () => {
      await new Promise((r) => io.close(r));
      await store.close();
    },
  };
}
