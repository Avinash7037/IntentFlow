import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApplication } from '../backend/app.js';
import { openStore } from '../backend/storage.js';
test('Authenticated laptop comparison changes and verifies the customer cart', async () => {
  const store = await openStore({ file: ':memory:' }),
    s = await createApplication({ store, demo: true });
  try {
    const agent = request.agent(s.app);
    await agent.post('/api/auth/demo').send({ role: 'customer' }).expect(200);
    const { body: w } = await agent
      .post('/api/workflows/plan')
      .send({
        objective:
          'Find three laptops under ₹60,000 with at least 16GB RAM, compare them and add the cheapest one to my cart.',
      })
      .expect(200);
    assert.equal(w.status, 'Planned');
    const { body: r } = await agent.post('/api/workflows/execute').send({ id: w.id }).expect(200);
    assert.equal(r.status, 'Completed', r.error);
    assert.equal(r.results.comparison.length, 3);
    const cart = (await agent.get('/api/cart')).body;
    assert.equal(cart[r.results.cartAdded.id], 1);
    assert.equal(
      r.results.comparison.find((p) => p.id === r.results.cartAdded.id).price,
      Math.min(...r.results.comparison.filter((p) => p.stock).map((p) => p.price)),
    );
  } finally {
    await s.close();
  }
});
