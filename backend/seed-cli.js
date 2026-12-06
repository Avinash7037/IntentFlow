import { openStore } from './storage.js';
if (process.env.NODE_ENV === 'production' || process.env.DEMO_MODE === 'false')
  throw Error('Demo seeding requires a development database.');
const db = await openStore({
  file: process.env.DATABASE_FILE,
  uri: process.env.MONGODB_URI,
  demo: true,
});
const d = await db.read();
console.log(
  'Seed inventory:',
  d.products.length,
  'products,',
  d.users.length,
  'users,',
  d.orders.length,
  'orders,',
  d.payments.length,
  'payments.',
);
await db.close();
