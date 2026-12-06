import mongoose from 'mongoose';
import { z } from 'zod';
import { seedState } from './seed.js';

const nonnegative = z.number().int().min(0);
const validators = {
  users: z.object({
    id: z.string(),
    email: z.string().email(),
    password: z.string(),
    role: z.enum(['customer', 'employee', 'manager', 'administrator']),
    active: z.boolean(),
  }),
  products: z.object({
    id: z.string(),
    name: z.string().min(1),
    price: nonnegative,
    stock: nonnegative,
    supplier: z.string(),
  }),
  orders: z.object({
    id: z.string(),
    owner: z.string(),
    total: nonnegative,
    status: z.string(),
    items: z.array(
      z.object({ id: z.string(), price: nonnegative, quantity: z.number().int().positive() }),
    ),
  }),
  payments: z.object({
    id: z.string(),
    order: z.string(),
    amount: nonnegative,
    status: z.string(),
  }),
  refunds: z.object({ id: z.string(), order: z.string(), amount: nonnegative, status: z.string() }),
  restocks: z.object({
    id: z.string(),
    product: z.string(),
    supplier: z.string(),
    quantity: z.number().int().positive(),
  }),
  workflows: z.object({
    id: z.string(),
    owner: z.string(),
    status: z.string(),
    objective: z.string(),
    events: z.array(z.unknown()),
  }),
  reports: z.object({
    id: z.string(),
    owner: z.string(),
    format: z.enum(['CSV', 'PDF']),
    hash: z.string(),
    file: z.string(),
  }),
};
function records(state) {
  const map = new Map();
  for (const [kind, values] of Object.entries(state)) {
    const rows = Array.isArray(values) ? values : [values];
    for (const data of rows) {
      const key = typeof data === 'string' ? data : data.id || 'singleton',
        _id = kind + '/' + key;
      map.set(_id, { _id, kind, data });
    }
  }
  return map;
}
function unpack(rows) {
  const state = {
    users: [],
    products: [],
    categories: [],
    suppliers: [],
    orders: [],
    payments: [],
    refunds: [],
    gateway: [],
    restocks: [],
    movements: [],
    reports: [],
    workflows: [],
    sessions: [],
    settings: {},
  };
  for (const row of rows) {
    if (row.kind === 'settings') state.settings = row.data;
    else if (Object.hasOwn(state, row.kind)) state[row.kind].push(row.data);
  }
  state.workflows.sort((a, b) => b.created.localeCompare(a.created));
  return state;
}
export async function mongoStore(uri, demo) {
  const conn = await mongoose
    .createConnection(uri, { serverSelectionTimeoutMS: 10000 })
    .asPromise();
  const schema = new mongoose.Schema(
    {
      _id: String,
      kind: { type: String, required: true, index: true },
      data: { type: mongoose.Schema.Types.Mixed, required: true },
    },
    { versionKey: false, minimize: false },
  );
  schema.index({ kind: 1, 'data.owner': 1, 'data.date': -1 });
  schema.index({ 'data.email': 1 }, { unique: true, partialFilterExpression: { kind: 'users' } });
  schema.index({ 'data.order': 1 }, { unique: true, partialFilterExpression: { kind: 'refunds' } });
  const Row = conn.model('Record', schema),
    Meta = conn.model(
      'Revision',
      new mongoose.Schema({ _id: String, n: Number }, { versionKey: false }),
    );
  await Row.init();
  await Meta.init();
  const transact = (fn) =>
    conn.transaction(fn, { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } });
  await transact(async (session) => {
    if (await Meta.exists({ _id: 'workspace' }).session(session)) return;
    const all = [...records(seedState(demo)).values()];
    if (all.length) await Row.insertMany(all, { session });
    await Meta.create([{ _id: 'workspace', n: 0 }], { session });
  });
  const read = async (session) =>
    unpack(
      await Row.find({})
        .session(session || null)
        .lean(),
    );
  return {
    read: () => transact(read),
    change: (fn) =>
      transact(async (session) => {
        // Serialize writers at the database boundary. MongoDB retries conflicting transactions.
        await Meta.updateOne({ _id: 'workspace' }, { $inc: { n: 1 } }, { session });
        const data = await read(session),
          before = new Map([...records(data)].map(([k, v]) => [k, JSON.stringify(v.data)]));
        const out = await fn(data),
          after = records(data),
          ops = [];
        for (const [key, r] of after) {
          if (before.get(key) === JSON.stringify(r.data)) continue;
          validators[r.kind]?.parse(r.data);
          ops.push({ replaceOne: { filter: { _id: key }, replacement: r, upsert: true } });
        }
        for (const key of before.keys())
          if (!after.has(key)) ops.push({ deleteOne: { filter: { _id: key } } });
        if (ops.length) await Row.bulkWrite(ops, { session });
        return out;
      }),
    close: () => conn.close(),
  };
}
