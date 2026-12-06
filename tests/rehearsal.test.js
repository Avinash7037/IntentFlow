import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';

test(
  'fresh demo preserves a configured database and starts a separate seeded workspace',
  { timeout: 20000 },
  async (t) => {
    const root = await mkdtemp(path.join(tmpdir(), 'intentflow-rehearsal-'));
    const existing = path.join(root, 'existing.sqlite');
    t.after(async () => {
      assert.equal(path.dirname(path.resolve(root)), path.resolve(tmpdir()));
      assert.match(path.basename(root), /^intentflow-rehearsal-/);
      await rm(root, { recursive: true, force: true, maxRetries: 3 });
    });
    await writeFile(existing, 'existing database sentinel');
    await mkdir(path.join(root, 'dist'));
    await writeFile(path.join(root, 'dist', 'index.html'), '<title>Rehearsal test</title>');
    const entry = fileURLToPath(new URL('../backend/fresh-demo.js', import.meta.url));
    const proc = spawn(process.execPath, [entry], {
      cwd: root,
      windowsHide: true,
      env: {
        ...process.env,
        NODE_ENV: 'development',
        DEMO_MODE: 'true',
        SERVE_BUILD: 'true',
        DATABASE_FILE: existing,
        MONGODB_URI: 'unused-fixture',
        AI_PROVIDER: 'openai',
      },
    });
    const closed = once(proc, 'close');
    try {
      let started = false;
      for await (const line of createInterface({ input: proc.stdout })) {
        const port = line.match(/listening on http:\/\/localhost:(\d+)/)?.[1];
        if (!port) continue;
        const base = 'http://127.0.0.1:' + port;
        const health = await (await fetch(base + '/api/health')).json();
        assert.equal(health.storage, 'SQLite');
        assert.equal(health.provider, 'demo');
        assert.equal(
          (
            await fetch(base + '/api/auth/demo', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: '{"role":"customer"}',
            })
          ).status,
          200,
        );
        started = true;
        break;
      }
      assert.ok(started);
      assert.equal(await readFile(existing, 'utf8'), 'existing database sentinel');
      assert.equal((await readdir(path.join(root, '.data'))).length, 1);
    } finally {
      proc.kill();
      await closed;
    }
  },
);
