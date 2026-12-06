import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createApplication } from './app.js';
import { deterministic } from './engine/interpret.js';
const service = await createApplication();
if (service.demo && !(await service.store.read()).workflows.length) {
  for (const objective of [
    'Compare last month’s sales with the previous month and prepare a performance report',
    'Find all products with fewer than 10 units in stock',
    'Find out why payments failed yesterday and generate a report',
  ]) {
    const w = await service.runner.create({
      owner: 'u0',
      objective,
      intent: deterministic(objective.replaceAll('’', "'").replace("month's", 'month')),
      provider: 'Deterministic demo',
    });
    await service.runner.advance('u0', w.id);
  }
}
const root = path.resolve('dist');
if (process.env.NODE_ENV === 'production' || process.env.SERVE_BUILD === 'true') {
  if (!existsSync(path.join(root, 'index.html'))) throw Error('Run npm run build first.');
  service.app.use(express.static(root));
  service.app.get('/{*path}', (req, res) => res.sendFile(path.join(root, 'index.html')));
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({
    server: { middlewareMode: true, proxy: {}, hmr: { server: service.http } },
    appType: 'spa',
  });
  service.app.use(vite.middlewares);
}
const port = Number(process.env.PORT || 5173);
service.http.listen(
  port,
  process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1'),
  () => console.log('IntentFlow listening on http://localhost:' + service.http.address().port),
);
