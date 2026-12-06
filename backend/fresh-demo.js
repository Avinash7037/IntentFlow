import { mkdir, mkdtemp } from 'node:fs/promises';
import path from 'node:path';

if (process.env.NODE_ENV === 'production' || process.env.DEMO_MODE === 'false')
  throw Error('Fresh rehearsal is available only in development.');
const root = path.resolve('.data');
await mkdir(root, { recursive: true });
const folder = await mkdtemp(path.join(root, 'rehearsal-'));
Object.assign(process.env, {
  NODE_ENV: 'development',
  DEMO_MODE: 'true',
  AI_PROVIDER: 'demo',
  MONGODB_URI: '',
  DATABASE_FILE: path.join(folder, 'intentflow.sqlite'),
  HOST: '127.0.0.1',
  PORT: '0',
});
console.log('Fresh local rehearsal database:', process.env.DATABASE_FILE);
await import('./index.js');
