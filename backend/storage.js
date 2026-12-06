import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { mongoStore } from './mongo.js';
import { seedState } from './seed.js';

export async function openStore({ file = '.data/intentflow.sqlite', uri = '', demo = true } = {}) {
  let read, commit, close;
  if (uri) return mongoStore(uri, demo);
  {
    if (file !== ':memory:') mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    const db = new DatabaseSync(file);
    db.exec(
      'PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY,revision INTEGER NOT NULL,data TEXT NOT NULL)',
    );
    if (!db.prepare('SELECT id FROM workspace WHERE id=1').get())
      db.prepare('INSERT OR IGNORE INTO workspace VALUES(1,0,?)').run(
        JSON.stringify(seedState(demo)),
      );
    read = () => {
      const row = db.prepare('SELECT revision,data FROM workspace WHERE id=1').get();
      return { revision: row.revision, data: JSON.parse(row.data) };
    };
    commit = (revision, data) =>
      db
        .prepare('UPDATE workspace SET data=?, revision=revision+1 WHERE id=1 AND revision=?')
        .run(JSON.stringify(data), revision).changes;
    close = () => db.close();
  }
  return {
    read: async () => (await read()).data,
    async change(fn) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const { revision, data } = await read();
        const out = await fn(data);
        if (await commit(revision, data)) return out;
      }
      throw Object.assign(new Error('Workspace changed concurrently. Please retry.'), {
        status: 409,
      });
    },
    close,
  };
}
