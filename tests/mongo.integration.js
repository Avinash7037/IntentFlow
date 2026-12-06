import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import { openStore } from '../backend/storage.js';
import { createApplication } from '../backend/app.js';
import { deterministic } from '../backend/engine/interpret.js';
const mongo = await MongoMemoryReplSet.create({
  binary: { version: process.env.TEST_MONGODB_VERSION || '8.0.12' },
  replSet: { count: 1 },
});
let s;
try {
  const uri = mongo.getUri('intentflow_test');
  const store = await openStore({ uri, demo: true });
  s = await createApplication({ store, demo: true });
  const objective = 'Compare three laptops under ₹60,000 and add the cheapest one to my cart';
  const w = await s.runner.create({ owner: 'u3', objective, intent: deterministic(objective) });
  const results = await Promise.all([s.runner.advance('u3', w.id), s.runner.advance('u3', w.id)]);
  assert.ok(results.every((r) => r.status === 'Completed'));
  await s.close();
  s = null;
  const reopened = await openStore({ uri, demo: true });
  try {
    const db = await reopened.read();
    assert.equal(db.workflows[0].status, 'Completed');
    assert.equal(
      Object.values(db.users.find((u) => u.id === 'u3').cart).reduce((s, q) => s + q, 0),
      1,
    );
    console.log(
      'MongoDB replica-set seed, concurrent workflow execution and persisted read-back passed.',
    );
  } finally {
    await reopened.close();
  }
  process.env.NODE_ENV = 'production';
  process.env.CLIENT_URL = 'https://intentflow.example';
  process.env.JWT_SECRET = randomBytes(48).toString('hex');
  process.env.MONGODB_URI = mongo.getUri('intentflow_production_test');
  const email = 'owner@example.test';
  const password = randomBytes(24).toString('hex');
  execFileSync(process.execPath, ['backend/bootstrap.js'], {
    env: { ...process.env, ADMIN_EMAIL: email, ADMIN_PASSWORD: password },
  });
  s = await createApplication();
  const api = request(s.app);
  await api.post('/api/auth/demo').send({}).expect(403);
  await api.post('/api/auth/login').set('Origin', 'https://elsewhere.example')
    .send({ email, password }).expect(403);
  const login = await api.post('/api/auth/login').set('Origin', process.env.CLIENT_URL)
    .send({ email, password }).expect(200);
  assert.ok(login.headers['set-cookie'].some(cookie => cookie.includes('Secure') && cookie.includes('HttpOnly')));
  console.log('Production bootstrap, origin checks, demo lockout and secure login passed.');
} finally {
  if (s) await s.close();
  await mongo.stop();
}
