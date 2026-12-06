import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { engine } from '../backend/engine/runner.js';
import { openStore } from '../backend/storage.js';
import { createApplication } from '../backend/app.js';
import { z } from 'zod';
import { register } from '../backend/engine/registry.js';

function adapter(id, need, give, cost, run, verify = () => true) {
  return {
    id,
    label: id,
    permission: 'products:read',
    needs: need,
    gives: [give],
    cost,
    readOnly: true,
    input: z.unknown(),
    output: z.number(),
    run,
    verify,
  };
}
test('library adapter executes a real reservation and verifies persisted state', async (t) => {
  const store = await openStore({ file: ':memory:' });
  t.after(() => store.close());
  const registry = () =>
    register([
      adapter('library.lookup', [], 'book', 1, () => 7),
      {
        ...adapter(
          'library.reserve',
          ['book'],
          'reserved',
          1,
          (c) => {
            c.db.settings.reservedBook = c.f.book;
            return c.f.book;
          },
          (c, n) => c.db.settings.reservedBook === n,
        ),
        readOnly: false,
      },
    ]);
  const r = engine({ store, registry, bind: () => ({}) }),
    w = await r.create({
      owner: 'u3',
      objective: 'Reserve a book',
      intent: { goals: ['reserved'] },
    });
  assert.equal((await r.advance('u3', w.id)).status, 'Completed');
  assert.equal((await store.read()).settings.reservedBook, 7);
  assert.throws(() => register([registry()[0], registry()[0]]));
});
test('failed verification rolls back an uncommitted effect and retains the verified checkpoint', async (t) => {
  const store = await openStore({ file: ':memory:' });
  t.after(() => store.close());
  const registry = () => [
    adapter('library.lookup', [], 'book', 1, () => 7),
    {
      ...adapter(
        'library.save',
        ['book'],
        'reserved',
        1,
        (c) => {
          c.db.settings.shouldRollback = true;
          return 2;
        },
        () => false,
      ),
      readOnly: false,
    },
  ];
  const r = engine({ store, registry, bind: () => ({}) }),
    w = await r.create({
      owner: 'u3',
      objective: 'Reserve a book',
      intent: { goals: ['reserved'] },
    });
  const out = await r.advance('u3', w.id);
  assert.equal(out.status, 'Failed');
  assert.equal(out.index, 1);
  assert.equal((await store.read()).settings.shouldRollback, undefined);
});
test('read failure replans to a working alternate registered path', async (t) => {
  const store = await openStore({ file: ':memory:' });
  t.after(() => store.close());
  const registry = () => [
    adapter('library.fast', [], 'book', 1, () => {
      throw Object.assign(Error('Transient outage'), { code: 'TRANSIENT' });
    }),
    adapter('library.lookup', [], 'book', 3, () => 7),
  ];
  const r = engine({ store, registry, bind: () => ({}) }),
    w = await r.create({ owner: 'u3', objective: 'Find a book', intent: { goals: ['book'] } });
  await r.respond('u3', w.id, 'pause');
  const done = await r.respond('u3', w.id, 'execute');
  assert.equal(done.status, 'Completed');
  assert.ok(done.events.some((e) => e.abandoned === 'library.fast'));
  assert.equal(done.results.book, 7);
});
test('login, registration, account updates, role checks and refresh rotation', async (t) => {
  const store = await openStore({ file: ':memory:' }),
    app = await createApplication({ store, demo: true });
  t.after(() => app.close());
  const a = request.agent(app.app);
  await a
    .post('/api/auth/register')
    .send({ name: 'Example Shopper', email: 'shopper@example.test', password: 'LongSamplePass1!' })
    .expect(200);
  await a
    .post('/api/account/profile')
    .send({ name: 'Example Shopper', addresses: ['14 Park Road'] })
    .expect(200);
  await a.post('/api/account/wishlist').send({ id: 'P1002' }).expect(200);
  await a.get('/api/payments').expect(403);
  await a.post('/api/auth/refresh').send({}).expect(200);
  await a.post('/api/auth/logout').send({}).expect(200);
  await a.get('/api/auth/me').expect(401);
  await a
    .post('/api/auth/login')
    .send({ email: 'shopper@example.test', password: 'LongSamplePass1!' })
    .expect(200);
  assert.ok((await a.get('/api/wishlist')).body.includes('P1002'));
});
test('invalid intent fields fail validation and an unsupported objective asks for clarification', async (t) => {
  const store = await openStore({ file: ':memory:' }),
    app = await createApplication({ store, demo: true });
  t.after(() => app.close());
  const a = request.agent(app.app);
  await a.post('/api/auth/demo').send({ role: 'customer' });
  await a
    .post('/api/workflows/plan')
    .send({ objective: 'Edit prices', intent: { goals: ['discounted'], percent: -20 } })
    .expect(400);
  const { body: w } = await a
    .post('/api/workflows/plan')
    .send({ objective: 'Write a poem' })
    .expect(200);
  assert.equal(w.status, 'Clarification');
  const { body: done } = await a
    .post('/api/workflows/' + w.id + '/clarify')
    .send({ text: 'Show me laptops' })
    .expect(200);
  assert.equal(done.status, 'Completed');
});
