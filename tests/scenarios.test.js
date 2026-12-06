import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../backend/app.js';
import { openStore } from '../backend/storage.js';
import { deterministic, intentSchema } from '../backend/engine/interpret.js';
import { plan } from '../backend/engine/planner.js';
import { inPeriod } from '../backend/calendar.js';
import request from 'supertest';

async function fixture(t) {
  const store = await openStore({ file: ':memory:' }),
    s = await createApplication({ store, demo: true });
  t.after(() => s.close());
  const create = (objective, user = 'u0', more = {}) =>
    s.runner.create({ owner: user, objective, intent: deterministic(objective), ...more });
  const run = async (text, user = 'u0', more = {}) => {
    const w = await create(text, user, more);
    return s.runner.advance(user, w.id);
  };
  const approve = (w, user = 'u0') =>
    s.runner.respond(user, w.id, 'approve', { token: w.approval.token });
  return { s, store, create, run, approve };
}
test('payment failure and monthly sales reports use actual records and downloadable files', async (t) => {
  const { run, store, s } = await fixture(t);
  const w = await run('Find out why payments failed yesterday and generate a report.');
  assert.equal(w.status, 'Completed', w.error);
  const db = await store.read(),
    rows = db.payments.filter((p) => p.status === 'Failed' && inPeriod(p.date, 'yesterday'));
  assert.equal(w.results.failures.count, rows.length);
  assert.equal(
    w.results.failures.amount,
    rows.reduce((n, p) => n + p.amount, 0),
  );
  const agent = request.agent(s.app);
  await agent.post('/api/auth/demo').send({ role: 'administrator' });
  const download = await agent.get('/api/reports/' + w.results.report.id + '/download').expect(200);
  assert.equal(download.body.subarray(0, 4).toString(), '%PDF');
  const sales = await run(
    "Compare last month's sales with the previous month and prepare a performance report.",
  );
  assert.equal(sales.status, 'Completed', sales.error);
  assert.ok(sales.results.sales.previous.orders > 0);
  assert.equal(sales.intent.period, 'lastMonth');
});
test('a single payment is resolved by selection, explicit ID or authorized clarification', async (t) => {
  const { s, store, run } = await fixture(t);
  const objective = 'Find why this payment failed.';
  const records = (await store.read()).payments;
  const failed = records.find((p) => p.status === 'Failed');
  const captured = records.find((p) => p.status === 'Captured');
  const unknown = await run(objective);
  assert.equal(unknown.status, 'Clarification');
  const clarified = await s.runner.respond('u0', unknown.id, 'clarify', { choice: failed.id });
  assert.deepEqual(clarified.results.paymentDiagnosis, failed);
  const agent = request.agent(s.app);
  await agent.post('/api/auth/demo').send({ role: 'administrator' }).expect(200);
  for (const [text, expected] of [
    [objective, failed],
    ['Find why payment ' + captured.id + ' failed', captured],
  ]) {
    const plan = await agent
      .post('/api/workflows/plan')
      .send({ objective: text, scope: { paymentId: failed.id } })
      .expect(200);
    const result = await agent
      .post('/api/workflows/' + plan.body.id + '/execute')
      .send({})
      .expect(200);
    assert.deepEqual(result.body.plan.path, ['payments.explain']);
    assert.deepEqual(result.body.results.paymentDiagnosis, expected);
  }
  const denied = await run(objective, 'u3');
  assert.equal(denied.status, 'Denied');
  assert.equal(denied.choices, undefined);
  assert.equal((await run('Find why payment ATT-missing failed')).status, 'Failed');
});
test('restock, bulk discount, refund and top-selling inventory report require approval and persist verified effects', async (t) => {
  const { run, approve, store } = await fixture(t);
  for (const [text, goal] of [
    [
      'Find all products with fewer than 10 units in stock and create restocking requests for them',
      'restocked',
    ],
    [
      "Apply a 15% discount to electronics products that haven't sold in the last 30 days",
      'discounted',
    ],
    [
      "Find cancelled prepaid orders that haven't been refunded and initiate their refunds",
      'refunded',
    ],
    [
      'Find my five best-selling products, check their inventory, create restocking requests for low-stock products and generate a summary report',
      'report',
    ],
  ]) {
    const w = await run(text);
    assert.equal(w.status, 'Awaiting approval', w.error);
    const out = await approve(w);
    assert.equal(out.status, 'Completed', out.error);
    assert.ok(goal in out.results);
    if (goal === 'discounted') {
      assert.ok(out.results.discounted.length);
      assert.equal(
        out.results.discounted[0].after,
        Math.round(out.results.discounted[0].before * 0.85),
      );
    }
  }
  const d = await store.read();
  assert.ok(d.restocks.length > 0);
  assert.equal(new Set(d.refunds.map((r) => r.order)).size, d.refunds.length);
});
test('fresh best-seller rehearsal persists nonempty, in-scope supplier requests and a report', async (t) => {
  const { run, approve, store } = await fixture(t);
  const w = await run(
    'Find my five best-selling products, check their inventory, create restocking requests for products with fewer than 10 units and generate a summary report.',
    'u1',
  );
  assert.equal(w.status, 'Awaiting approval');
  assert.ok(w.approval.rows.length > 0);
  const done = await approve(w, 'u1');
  assert.equal(done.status, 'Completed');
  assert.equal(done.results.top.length, 5);
  const db = await store.read();
  for (const request of done.results.restocked) {
    assert.ok(done.results.top.some((p) => p.id === request.product));
    assert.ok(db.products.find((p) => p.id === request.product).stock < 10);
    assert.ok(db.restocks.some((r) => r.id === request.id && r.quantity === request.quantity));
  }
  assert.ok(db.reports.some((r) => r.id === done.results.report.id && r.file));
});
test('customer denial, order clarification, rejection and ownership', async (t) => {
  const { s, run, store } = await fixture(t);
  const prices = async () => (await store.read()).products.map((p) => p.price);
  const beforePrices = await prices();
  assert.equal((await run('Reduce the prices of all products by 50%', 'u3')).status, 'Denied');
  assert.deepEqual(await prices(), beforePrices);
  let w = await run('Cancel my order', 'u3');
  assert.equal(w.status, 'Clarification');
  assert.ok(w.choices.length >= 2);
  w = await s.runner.respond('u3', w.id, 'clarify', { choice: w.choices[0].id });
  assert.equal(w.status, 'Awaiting approval');
  assert.equal((await s.runner.respond('u3', w.id, 'reject')).status, 'Rejected');
  assert.equal(
    (await store.read()).orders.find((o) => o.id === w.intent.orderId).status,
    'Processing',
  );
  const privateId = (await store.read()).orders.find((o) => o.owner === 'u4').id;
  const other = await run('Track ' + privateId, 'u3');
  assert.equal(other.status, 'Failed');
  assert.equal(other.index, 0);
});
test('changed resource state and expired approvals require a new confirmation', async (t) => {
  const { s, run, approve, store } = await fixture(t);
  let w = await run('Create restocking requests for low-stock products');
  const token = w.approval.token;
  await store.change((d) => {
    d.products.find((p) => p.id === w.approval.rows[0].id).stock = 25;
  });
  w = await approve(w);
  assert.equal(w.status, 'Awaiting approval');
  assert.notEqual(w.approval.token, token);
  assert.equal((await store.read()).restocks.length, 0);
  await store.change((d) => {
    d.workflows.find((x) => x.id === w.id).approvalExpires = Date.now() - 1;
  });
  w = await approve(w);
  assert.equal(w.status, 'Awaiting approval');
  await store.change((d) => {
    d.users[0].denied = ['inventory:restock'];
  });
  w = await approve(w);
  assert.equal(w.status, 'Denied');
});
test('bounded recovery, session context and idempotent concurrent execution', async (t) => {
  const { s, run, create, store } = await fixture(t);
  const phones = await run('Show me the three highest-rated smartphones under ₹25,000', 'u3', {
    inject: true,
  });
  assert.equal(phones.status, 'Completed');
  assert.ok(phones.events.some((e) => e.type === 'recovery'));
  const cmp = await run('Compare them', 'u3');
  assert.equal(cmp.results.comparison.length, 3);
  assert.equal(cmp.steps[0].id, 'products.compare');
  const w = await create('Add the cheapest one to my cart', 'u3', { key: 'single-cart-add' });
  const duplicate = await create(w.objective, 'u3', { key: 'single-cart-add' });
  assert.equal(duplicate.id, w.id);
  await Promise.all([s.runner.advance('u3', w.id), s.runner.advance('u3', w.id)]);
  assert.equal(
    Object.values((await store.read()).users.find((u) => u.id === 'u3').cart).reduce(
      (a, b) => a + b,
    ),
    1,
  );
});
test('least-cost alternative paths and permission-aware fallback', async (t) => {
  const { run } = await fixture(t);
  const a = await run('Show sales performance'),
    b = await run('Show sales performance', 'u2');
  assert.ok(a.plan.path.includes('analytics.snapshot'));
  assert.ok(b.plan.path.includes('analytics.aggregate'));
  assert.ok(b.plan.cost > a.plan.cost);
  assert.ok(b.plan.excluded.length > 0);
  assert.deepEqual(a.results.sales, b.results.sales);
});
test('non-commerce library adapter and structured validation', () => {
  const actions = [
    { id: 'library.lookup', needs: [], gives: ['book'], cost: 1, permission: 'read' },
    { id: 'library.reserve', needs: ['book'], gives: ['reserved'], cost: 1, permission: 'reserve' },
    { id: 'library.express', needs: [], gives: ['reserved'], cost: 4, permission: 'express' },
  ];
  const p = plan(actions, ['reserved']);
  assert.deepEqual(p.path, ['library.lookup', 'library.reserve']);
  assert.equal(p.candidates[1].cost, 4);
  assert.equal(plan(actions, ['reserved'], [], (x) => x === 'express').cost, 4);
  assert.equal(intentSchema.safeParse({ goals: ['arbitrary'] }).success, false);
  assert.equal(deterministic('paint a landscape'), null);
  assert.ok(
    inPeriod('2026-02-28T22:00:00Z', 'lastMonth', 'Asia/Kolkata', new Date('2026-04-05T12:00:00Z')),
  );
});
test('sandbox checkout preserves stock, payment, order and customer ownership', async (t) => {
  const { s, run, approve, store } = await fixture(t);
  const d = await store.read(),
    p = d.products.find((p) => p.stock > 1);
  await store.change((db) => {
    db.users[3].cart = { [p.id]: 2 };
    db.users[3].addresses = ['14 Lake Road'];
  });
  const w = await run('Place my order', 'u3');
  assert.equal(w.status, 'Awaiting approval');
  const done = await approve(w, 'u3');
  assert.equal(done.status, 'Completed');
  const db = await store.read();
  assert.equal(db.products.find((x) => x.id === p.id).stock, p.stock - 2);
  assert.equal(done.results.ordered.total, 2 * p.price);
  const cancelled = await s.runner.create({
    owner: 'u3',
    objective: 'Cancel checkout order',
    intent: { goals: ['cancelled'], orderId: done.results.ordered.id },
  });
  await approve(await s.runner.advance('u3', cancelled.id), 'u3');
  assert.equal((await store.read()).products.find((x) => x.id === p.id).stock, p.stock);
});
