import { performance } from 'node:perf_hooks';
import { id, allowed as defaultPermissionCheck, fail } from '../auth.js';
import { plan } from './planner.js';
import { digest } from '../reports.js';
export const log = (w, type, message, detail = {}) =>
  w.events.push({ at: new Date().toISOString(), type, message, ...detail });
export const publicRun = (w) => {
  const { facts, session, key, requestHash, approvalHash, payload, results, ...view } = w;
  return { ...view, results: results || {} };
};
export function engine({
  store,
  registry,
  bind,
  allowed = defaultPermissionCheck,
  onComplete = () => {},
  update = () => {},
}) {
  const lookup = (db, userId, wid) => {
    const u = db.users.find((u) => u.id === userId);
    if (!u?.active) fail('Sign in again.', 401);
    const w = db.workflows.find((w) => w.id === wid && w.owner === u.id);
    if (!w) fail('Workflow unavailable.', 404);
    return { db, u, w, i: w.intent, f: w.facts, tz: w.timezone, payload: w.payload || {} };
  };
  function prepare(c) {
    const { w, u } = c;
    if (!w.intent) {
      w.status = 'Clarification';
      w.question =
        'Which action should this workflow perform? Describe a product, order, inventory or reporting objective.';
      w.choices = [];
      return;
    }
    const binding = bind(c);
    if (binding.question) {
      Object.assign(w, binding, { status: 'Clarification' });
      log(w, 'clarification', binding.question);
      return;
    }
    w.facts = binding.facts || {};
    const actions = registry(w.intent),
      start = performance.now();
    w.plan = plan(actions, w.intent.goals, Object.keys(w.facts), (p) => allowed(u, p));
    w.planningMs = Number((performance.now() - start).toFixed(2));
    if (!w.plan.path) {
      const possible = plan(actions, w.intent.goals, Object.keys(w.facts));
      w.status = possible.path ? 'Denied' : 'Failed';
      w.error = possible.path
        ? 'Permission required: ' +
          [
            ...new Set(
              possible.path
                .map((k) => actions.find((a) => a.id === k).permission)
                .filter((p) => !allowed(u, p)),
            ),
          ].join(', ')
        : 'No valid path in the registered actions.';
      log(w, 'permission', w.error);
      return;
    }
    w.steps = w.plan.path.map((k) => {
      const a = actions.find((a) => a.id === k);
      return {
        id: k,
        label: a.label,
        needs: a.needs,
        gives: a.gives,
        cost: a.cost,
        permission: a.permission,
        sensitive: !!a.preview,
        risk: a.risk,
        status: 'Pending',
      };
    });
    w.status = 'Planned';
    log(w, 'planned', 'Selected lowest-cost permitted path', { cost: w.plan.cost });
    delete w.question;
    delete w.choices;
  }
  async function create({
    owner,
    objective,
    intent,
    provider = 'Manual',
    issue,
    tokens = 0,
    timezone = 'Asia/Kolkata',
    payload,
    inject = false,
    key,
    session,
    page = 'Workspace',
  }) {
    return store.change((db) => {
      const requestHash = digest([objective, intent, payload || {}]);
      if (key) {
        const prior = db.workflows.find((w) => w.owner === owner && w.key === key);
        if (prior) {
          if (prior.requestHash !== requestHash)
            fail('Idempotency key already used for different parameters.', 409);
          return publicRun(prior);
        }
      }
      const w = {
        id: id('WF'),
        owner,
        objective,
        intent,
        provider,
        tokens,
        timezone,
        page,
        payload,
        inject,
        key,
        created: new Date().toISOString(),
        status: 'Planning',
        events: [],
        steps: [],
        facts: {},
        index: 0,
        interactions: 1,
      };
      db.workflows.unshift(w);
      w.requestHash = requestHash;
      w.session = session;
      log(w, 'interpretation', provider + ' interpretation');
      prepare(lookup(db, owner, w.id));
      if (issue) {
        w.question = issue;
        log(w, 'provider', issue);
      }
      return publicRun(w);
    });
  }
  async function advance(owner, wid) {
    let view;
    for (let n = 0; n < 32; n++) {
      try {
        view = await store.change(async (db) => {
          const c = lookup(db, owner, wid),
            { w, u } = c;
          if (!['Planned', 'Running', 'Approved'].includes(w.status)) return publicRun(w);
          const registered = registry(w.intent);
          if (w.index === w.steps.length) {
            for (const s of w.steps) {
              const a = registered.find((a) => a.id === s.id);
              if (!allowed(u, a.permission))
                fail('Permission changed before final verification.', 403);
              if (!a.verify(c, w.facts[a.gives[0]]))
                fail('Final verification failed for ' + a.label, 409);
            }
            if (!w.intent.goals.every((g) => Object.hasOwn(w.facts, g)))
              fail('A goal condition is missing.', 409);
            w.results = Object.fromEntries(w.intent.goals.map((g) => [g, w.facts[g]]));
            onComplete(c);
            u.context.lastWorkflow = w.id;
            w.status = 'Completed';
            w.finished = new Date().toISOString();
            log(w, 'verified', 'All requested outcomes verified against committed state.');
            return publicRun(w);
          }
          const s = w.steps[w.index],
            a = registered.find((a) => a.id === s.id);
          if (!allowed(u, a.permission)) fail('Permission required: ' + a.permission, 403);
          if (!a.needs.every((k) => Object.hasOwn(c.f, k)))
            fail('Missing dependency for ' + s.label, 409);
          a.input.parse(c);
          if (a.readOnly) {
            const batch = [];
            for (const pending of w.steps.slice(w.index)) {
              const read = registered.find((x) => x.id === pending.id);
              if (
                !read.readOnly ||
                !allowed(u, read.permission) ||
                !read.needs.every((k) => Object.hasOwn(c.f, k))
              )
                break;
              batch.push({ read, pending });
            }
            const values = await Promise.all(
              batch.map(async ({ read }) => {
                const start = performance.now();
                let timer;
                try {
                  if (w.inject && !w.injected && read.id === a.id)
                    throw Object.assign(Error('Transient service failure'), { code: 'TRANSIENT' });
                  const timeout = new Promise((_, reject) => {
                    timer = setTimeout(
                      () => reject(Object.assign(Error('Read timed out'), { code: 'TRANSIENT' })),
                      8000,
                    );
                  });
                  read.input.parse(c);
                  const value = await Promise.race([read.run(c), timeout]);
                  read.output.parse(value);
                  if (!read.verify(c, value))
                    fail('Read verification failed for ' + read.label, 409);
                  return { value, durationMs: Number((performance.now() - start).toFixed(2)) };
                } finally {
                  clearTimeout(timer);
                }
              }),
            );
            for (const [n, { read, pending }] of batch.entries()) {
              const { value, durationMs } = values[n];
              c.f[read.gives[0]] = value;
              Object.assign(pending, { status: 'Verified', durationMs });
              log(w, 'permission', read.permission + ' granted', { action: read.id });
              log(w, 'action', read.label, {
                action: read.id,
                verified: true,
                durationMs,
                batchSize: batch.length,
              });
              w.index++;
            }
            w.status = 'Running';
            return publicRun(w);
          }
          const rows = a.preview ? await a.preview(c) : undefined;
          if (a.preview) {
            const hash = digest([owner, w.id, a.id, w.intent, w.payload || {}, rows]);
            if (
              w.status !== 'Approved' ||
              hash !== w.approvalHash ||
              Date.now() > w.approvalExpires
            ) {
              w.approval = {
                action: a.label,
                permission: a.permission,
                rows,
                count: rows.length,
                token: id('CONF'),
                expires: new Date(Date.now() + 600000).toISOString(),
              };
              w.approvalHash = hash;
              w.approvalExpires = Date.parse(w.approval.expires);
              w.status = 'Awaiting approval';
              s.status = 'Awaiting approval';
              log(w, 'approval', 'Review current resource values before execution.', {
                action: a.id,
              });
              return publicRun(w);
            }
          }
          const start = performance.now();
          log(w, 'permission', a.permission + ' granted', { action: a.id });
          if (rows)
            log(w, 'changes', 'Approved resource changes', {
              action: a.id,
              changes: rows.map((r) => ({
                id: r.id || r.name,
                before: r.before,
                after: r.after,
                quantity: r.quantity,
                amount: r.amount ?? r.total,
              })),
            });
          const out = await a.run(c, rows);
          a.output.parse(out);
          if (!a.verify(c, out)) fail('Verification failed for ' + a.label, 409);
          c.f[a.gives[0]] = out;
          s.status = 'Verified';
          s.durationMs = Number((performance.now() - start).toFixed(2));
          w.index++;
          w.status = 'Running';
          delete w.approval;
          delete w.approvalHash;
          log(w, 'action', a.label, {
            action: a.id,
            verified: true,
            durationMs: s.durationMs,
            records: Array.isArray(out) ? out.length : 1,
          });
          return publicRun(w);
        });
      } catch (e) {
        view = await store.change((db) => {
          const { w, u } = lookup(db, owner, wid);
          if (!['Running', 'Planned', 'Approved'].includes(w.status)) return publicRun(w);
          const s = w.steps[w.index],
            read = registry(w.intent).find((a) => a.id === s?.id);
          if (e.code === 'TRANSIENT' && read?.readOnly) {
            w.injected = true;
            s.attempts = (s.attempts || 0) + 1;
            if (s.attempts <= 2) {
              w.status = 'Running';
              log(w, 'recovery', e.message + '. Retrying from verified checkpoint.', {
                action: s.id,
                attempt: s.attempts,
              });
              return publicRun(w);
            }
            const actions = registry(w.intent).filter((a) => a.id !== s.id),
              alternative = plan(actions, w.intent.goals, Object.keys(w.facts), (p) =>
                allowed(u, p),
              );
            if (alternative.path) {
              w.steps.splice(
                w.index,
                Infinity,
                ...alternative.path.map((key) => {
                  const a = actions.find((a) => a.id === key);
                  return {
                    id: key,
                    label: a.label,
                    needs: a.needs,
                    gives: a.gives,
                    cost: a.cost,
                    permission: a.permission,
                    sensitive: !!a.preview,
                    risk: a.risk,
                    status: 'Pending',
                  };
                }),
              );
              w.plan = alternative;
              w.status = 'Running';
              log(w, 'recovery', 'Selected an alternative permitted path.', { abandoned: s.id });
              return publicRun(w);
            }
          }
          w.status = e.status === 403 ? 'Denied' : 'Failed';
          w.error = e.issues ? 'Invalid action parameters.' : e.message;
          if (s) s.status = w.status;
          log(w, 'error', w.error, { verifiedSteps: w.index });
          return publicRun(w);
        });
      }
      update(owner, view);
      if (view.status !== 'Running') return view;
      const last = view.events.at(-1);
      await new Promise((resolve) =>
        setTimeout(resolve, last?.type === 'recovery' ? 50 * 2 ** (last.attempt || 1) : 0),
      );
    }
    return view;
  }
  async function respond(owner, wid, op, body = {}) {
    let view = await store.change((db) => {
      const c = lookup(db, owner, wid),
        { w } = c;
      w.interactions++;
      if (op === 'pause' && ['Running', 'Planned'].includes(w.status)) {
        w.status = 'Paused';
        log(w, 'paused', 'Paused at the last verified checkpoint.');
      } else if (op === 'execute' && w.status === 'Paused') {
        w.status = 'Planned';
        log(w, 'resumed', 'Resumed from the last verified checkpoint.');
      } else if (op === 'cancel' && !['Completed', 'Rejected', 'Cancelled'].includes(w.status)) {
        w.status = 'Cancelled';
        log(w, 'cancelled', 'Stopped at the last committed checkpoint.');
      } else if (op === 'reject' && w.status === 'Awaiting approval') {
        w.status = 'Rejected';
        log(w, 'rejected', 'Proposed changes rejected.');
      } else if (
        op === 'approve' &&
        w.status === 'Awaiting approval' &&
        body.token === w.approval.token
      ) {
        w.status = 'Approved';
        log(w, 'approval', 'Explicit confirmation received.');
      } else if (op === 'clarify' && w.status === 'Clarification') {
        if (w.choices?.length) {
          const chosen = w.choices.find((x) => x.id === body.choice);
          if (!chosen) fail('Choose an available resource.');
          Object.assign(w.intent, chosen.bind);
        } else if (body.intent) w.intent = body.intent;
        else fail('Please enter a supported objective.');
        log(w, 'clarified', 'Clarification received.');
        prepare(c);
      } else if (op === 'retry' && w.status === 'Failed') {
        if (!w.plan?.path) prepare(c);
        else {
          w.status = 'Planned';
          delete w.error;
        }
        log(w, 'recovery', 'Resuming from verified checkpoint.');
      } else if (op === 'execute' && ['Planned', 'Running', 'Completed'].includes(w.status)) {
      } else fail('This workflow has changed. Refresh its details.', 409);
      return publicRun(w);
    });
    update(owner, view);
    if (['Planned', 'Approved', 'Running'].includes(view.status)) view = await advance(owner, wid);
    return view;
  }
  return { create, advance, respond };
}
