import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { openStore } from './storage.js';
import { id } from './auth.js';
if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI)
  throw Error('Set MONGODB_URI before creating a production administrator.');
const email = z.string().email().parse(process.env.ADMIN_EMAIL).toLowerCase(),
  password = await bcrypt.hash(z.string().min(14).max(72).parse(process.env.ADMIN_PASSWORD), 12);
const store = await openStore({
  uri: process.env.MONGODB_URI,
  file: process.env.DATABASE_FILE,
  demo: false,
});
try {
  await store.change((db) => {
    if (db.users.some((u) => u.role === 'administrator'))
      throw Error('An administrator already exists.');
    db.users.push({
      id: id('USR'),
      email,
      name: 'Workspace owner',
      password,
      active: true,
      role: 'administrator',
      denied: [],
      addresses: [],
      wishlist: [],
      cart: {},
      context: {},
    });
  });
  console.log('Administrator created.');
} finally {
  await store.close();
}
