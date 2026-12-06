import { commerceOutputs } from './commerce-schemas.js';
import { z } from 'zod';
import { register } from './engine/registry.js';
import { sandboxRefund, verifySandboxRefund } from './payments.js';
import { allowed, fail, id, ownOrders, rolePermissions } from './auth.js';
import {
  product,
  activeProducts,
  searchProducts,
  summary,
  salesRecords,
  aggregateSales,
  eligibleRefunds,
  pickOrder,
  assertItems,
  setCartQuantity,
} from './commerce.js';
import { inPeriod } from './calendar.js';
import { buildReport, reportRows, digest } from './reports.js';

const input = z
  .object({
    db: z.object({ products: z.array(z.unknown()) }).passthrough(),
    u: z.object({ id: z.string() }).passthrough(),
    i: z.object({ goals: z.array(z.string()) }).passthrough(),
    f: z.record(z.unknown()),
  })
  .passthrough();
const output = z.unknown().refine((x) => x !== undefined && x !== null, 'Empty action result');
const action = (id, label, permission, needs, gives, run, options = {}) => ({
  id,
  label,
  permission,
  needs,
  gives: [gives],
  cost: 1,
  input,
  output,
  run,
  verify: (c, v) => v != null,
  ...options,
});
const ids = (rows) => rows.map((p) => p.id);
const items = (db, ids) => ids.map((id) => product(db, id)).filter((p) => p && !p.archived);
const groupFailures = (rows) => {
  const groups = new Map();
  for (const p of rows) {
    const k = [p.method, p.reason].join('|');
    const g = groups.get(k) || {
      method: p.method,
      reason: p.reason || 'Unspecified',
      count: 0,
      amount: 0,
    };
    g.count++;
    g.amount += p.amount;
    groups.set(k, g);
  }
  return {
    count: rows.length,
    amount: rows.reduce((s, p) => s + p.amount, 0),
    groups: [...groups.values()],
    transactions: rows,
  };
};
const publicProduct = (p) => ({
  id: p.id,
  name: p.name,
  price: p.price,
  rating: p.rating,
  stock: p.stock,
  ram: p.ram,
  battery: p.battery,
  image: p.image,
  variant: p.variant,
});
const orderGoal = (i) =>
  ['cancelled', 'returnRequested', 'refundRequested', 'orderUpdated', 'tracked'].find((g) =>
    i.goals.includes(g),
  ) || 'tracked';
function lowProducts(c) {
  const source = c.i.goals.includes('top')
    ? items(
        c.db,
        c.f.top.map((p) => p.id),
      )
    : activeProducts(c.db);
  return source
    .filter((p) => p.stock < (c.i.threshold || 10))
    .map((p) => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
      supplier: p.supplier,
      target: p.target,
    }));
}
function restockPreview(c) {
  return lowProducts(c)
    .filter((p) => !c.db.restocks.some((r) => r.product === p.id && r.status === 'Requested'))
    .map((p) => {
      const s = c.db.suppliers.find((s) => s.id === p.supplier);
      if (!s) fail('Assign a supplier to ' + p.name + ' before restocking.');
      return {
        id: p.id,
        name: p.name,
        before: p.stock,
        after: p.target,
        quantity: Math.max(1, p.target - p.stock),
        supplier: s.id,
        supplierName: s.name,
      };
    });
}
function discounts({ db, i, tz }) {
  if (!i.percent) fail('Enter a discount percentage between 1 and 95.');
  const sold = new Set(
    db.orders
      .filter((o) => o.status !== 'Cancelled' && inPeriod(o.date, String(i.days || 30), tz))
      .flatMap((o) => o.items.map((l) => l.id)),
  );
  return searchProducts(db, { category: i.category, productIds: i.productIds })
    .filter((p) => !i.days || !sold.has(p.id))
    .map((p) => ({
      id: p.id,
      name: p.name,
      before: p.price,
      after: Math.round(p.price * (1 - i.percent / 100)),
    }));
}
function orderPreview(c) {
  const o = pickOrder(c.db, c.u, c.i, orderGoal(c.i))[0];
  if (!o || o.id !== c.f.order.id)
    fail('Order eligibility changed. Choose an eligible order.', 409);
  const status = c.i.goals.includes('cancelled')
    ? 'Cancelled'
    : c.i.goals.includes('returnRequested')
      ? 'Return requested'
      : c.i.goals.includes('refundRequested')
        ? 'Refund requested'
        : c.payload.status;
  const transitions = {
    Processing: ['Shipped'],
    Shipped: ['Delivered'],
    'Return requested': ['Returned'],
  };
  if (c.i.goals.includes('orderUpdated') && !transitions[o.status]?.includes(status))
    fail('This order transition is unavailable.');
  return [{ id: o.id, name: o.id, before: o.status, after: status, amount: o.total }];
}
function transition(c, rows) {
  const r = rows[0],
    o = c.db.orders.find((o) => o.id === r.id);
  o.status = r.after;
  o.history.push({ date: new Date().toISOString(), status: o.status });
  if (['Returned', 'Cancelled'].includes(o.status))
    for (const l of o.items) {
      const p = product(c.db, l.id);
      p.stock += l.quantity;
      c.db.movements.push({
        id: id('MOV'),
        product: p.id,
        delta: l.quantity,
        reason: o.status,
        order: o.id,
        date: new Date().toISOString(),
      });
    }
  return { id: o.id, status: o.status };
}
const checkOrder = ({ db }, r) => db.orders.some((o) => o.id === r.id && o.status === r.status);
const priceVerify = ({ db }, rows) => rows.every((r) => product(db, r.id)?.price === r.after);
const productTarget = (c) => {
  const p = product(c.db, c.i.productIds?.[0]);
  if (!p || p.archived) fail('Select an active product.');
  return p;
};
export function commerceRegistry(i) {
  const a = [
    action('products.search', 'Search the catalog', 'products:read', [], 'matches', (c) =>
      ids(
        searchProducts(c.db, c.i).filter((p) => !c.i.goals.includes('cartAdded') || p.stock > 0),
      ).slice(0, c.i.count || 112),
    ),
    action('products.rank', 'Rank matching products', 'products:read', ['matches'], 'ranked', (c) =>
      c.f.matches.slice(0, c.i.count || 3),
    ),
    action(
      'products.compare',
      'Compare specifications',
      'products:read',
      ['ranked'],
      'comparison',
      (c) => items(c.db, c.f.ranked).map(publicProduct),
    ),
    action(
      'products.cheapest',
      'Select lowest price',
      'products:read',
      [i.goals.includes('comparison') ? 'comparison' : 'ranked'],
      'selected',
      (c) => {
        const rows = items(c.db, c.f.ranked)
          .filter((p) => p.stock > 0)
          .sort((a, b) => a.price - b.price);
        if (!rows[0]) fail('No in-stock products match this selection.');
        return rows[0].id;
      },
    ),
    action(
      'cart.add',
      'Add product to cart',
      'cart:update',
      ['selected'],
      'cartAdded',
      (c) => {
        const p = product(c.db, c.f.selected),
          q = (c.u.cart[c.f.selected] || 0) + (c.i.quantity || 1);
        setCartQuantity(c.u, p, q);
        return { id: p.id, name: p.name, quantity: q };
      },
      { verify: (c, r) => c.u.cart[r.id] === r.quantity },
    ),
    action(
      'cart.clean',
      'Remove unavailable items',
      'cart:update',
      [],
      'cartClean',
      (c) => {
        for (const k of Object.keys(c.u.cart))
          if (!product(c.db, k)?.stock || product(c.db, k).archived) delete c.u.cart[k];
        return { ...c.u.cart };
      },
      { verify: (c, r) => Object.keys(r).every((k) => product(c.db, k)?.stock > 0) },
    ),
    action('orders.find', 'Identify eligible order', 'orders:own', [], 'order', (c) => {
      const o = pickOrder(c.db, c.u, c.i, orderGoal(c.i))[0];
      if (!o) fail('No accessible order meets the requested conditions.', 404);
      return { id: o.id, status: o.status };
    }),
    action('orders.track', 'Read order timeline', 'orders:own', ['order'], 'tracked', (c) =>
      ownOrders(c.db, c.u).find((o) => o.id === c.f.order.id),
    ),
    action('orders.returns', 'Find returnable orders', 'orders:own', [], 'eligibleOrders', (c) =>
      pickOrder(c.db, c.u, c.i, 'returnRequested'),
    ),
    ...[
      ['orders.cancel', 'Cancel order', 'cancelled'],
      ['orders.return', 'Request return', 'returnRequested'],
      ['orders.transition', 'Update order status', 'orderUpdated'],
    ].map(([key, label, fact]) =>
      action(
        key,
        label,
        fact === 'orderUpdated' ? 'orders:update' : 'orders:own',
        ['order'],
        fact,
        transition,
        { preview: orderPreview, verify: checkOrder },
      ),
    ),
    action(
      'orders.checkout',
      'Place sandbox order',
      'orders:own',
      [],
      'ordered',
      (c, rows) => {
        const lines = rows[0].items,
          now = new Date().toISOString(),
          o = {
            id: id('ORD'),
            date: now,
            owner: c.u.id,
            assigned: 'u2',
            status: 'Processing',
            items: lines,
            method: 'Sandbox',
            total: rows[0].total,
            address: rows[0].address,
            history: [{ date: now, status: 'Processing' }],
          };
        c.db.orders.push(o);
        for (const l of lines) {
          product(c.db, l.id).stock -= l.quantity;
          c.db.movements.push({
            id: id('MOV'),
            product: l.id,
            delta: -l.quantity,
            order: o.id,
            date: now,
            reason: 'Checkout',
          });
        }
        c.db.payments.push({
          id: id('PAY'),
          order: o.id,
          date: now,
          amount: o.total,
          method: 'Sandbox',
          status: 'Captured',
        });
        c.u.cart = {};
        return o;
      },
      {
        preview: (c) => {
          const lines = assertItems(c.db, c.u.cart);
          if (!c.u.addresses.length) fail('Add a delivery address in Profile before checkout.');
          return [
            {
              name: 'Sandbox checkout',
              items: lines,
              address: c.u.addresses[0],
              total: lines.reduce((s, l) => s + l.price * l.quantity, 0),
            },
          ];
        },
        verify: (c, o) =>
          checkOrder(c, o) &&
          Object.keys(c.u.cart).length === 0 &&
          c.db.payments.some((p) => p.order === o.id && p.amount === o.total),
      },
    ),
    action(
      'payments.explain',
      'Inspect the recorded payment outcome',
      'payments:read',
      [],
      'paymentDiagnosis',
      ({ db, i, tz }) => {
        if (!i.paymentId) fail('No failed payments were found for this period.');
        const record = db.payments.find((p) => p.id.toLowerCase() === i.paymentId.toLowerCase());
        if (!record || !inPeriod(record.date, i.period, tz))
          fail('Payment unavailable for this period.');
        return commerceOutputs.paymentDiagnosis.parse(record);
      },
      {
        verify: ({ db }, result) => {
          const record = db.payments.find((p) => p.id === result.id);
          return (
            !!record && digest(commerceOutputs.paymentDiagnosis.parse(record)) === digest(result)
          );
        },
      },
    ),
    action(
      'payments.findFailed',
      'Retrieve failed payments',
      'payments:read',
      [],
      'failedRows',
      (c) =>
        c.db.payments.filter((p) => p.status === 'Failed' && inPeriod(p.date, c.i.period, c.tz)),
    ),
    action(
      'payments.analyze',
      'Group recorded failure reasons',
      'payments:read',
      ['failedRows'],
      'failures',
      (c) => groupFailures(c.f.failedRows),
    ),
    action(
      'analytics.read',
      'Read sales records',
      'analytics:read',
      [],
      'salesRows',
      (c) => salesRecords(c.db, c.i.period, c.tz),
      { cost: 2 },
    ),
    action(
      'analytics.aggregate',
      'Aggregate sales records',
      'analytics:read',
      ['salesRows'],
      'salesBase',
      // Older in-flight workflows stored an already aggregated salesRows checkpoint.
      (c) => (Array.isArray(c.f.salesRows.orders) ? aggregateSales(c.f.salesRows) : c.f.salesRows),
      { cost: 2 },
    ),
    action(
      'analytics.snapshot',
      'Query sales summary',
      'analytics:fast',
      [],
      'salesBase',
      (c) => summary(c.db, c.i.period, c.tz),
      { cost: 2 },
    ),
    action(
      'analytics.sales',
      'Calculate performance metrics',
      'analytics:read',
      ['salesBase'],
      'sales',
      (c) => {
        const s = { ...c.f.salesBase };
        if (c.i.comparePeriods) {
          s.previous = summary(c.db, 'previousMonth', c.tz);
          s.growth = s.previous.revenue
            ? Math.round((s.revenue / s.previous.revenue - 1) * 10000) / 100
            : null;
        }
        return s;
      },
    ),
    action('analytics.top', 'Identify best sellers', 'analytics:read', ['salesBase'], 'top', (c) =>
      c.f.salesBase.top.slice(0, c.i.count || 5),
    ),
    action(
      'inventory.low',
      'Check available stock',
      'inventory:read',
      i.goals.includes('top') ? ['top'] : [],
      'low',
      lowProducts,
    ),
    action(
      'suppliers.resolve',
      'Resolve product suppliers',
      'suppliers:read',
      [],
      'suppliers',
      (c) => c.db.suppliers.map((s) => s.id),
    ),
    action(
      'inventory.restock',
      'Create restocking requests',
      'inventory:restock',
      ['suppliers', 'low'],
      'restocked',
      (c, rows) =>
        rows.map((r) => {
          const entry = {
            id: id('RST'),
            product: r.id,
            supplier: r.supplier,
            quantity: r.quantity,
            status: 'Requested',
            date: new Date().toISOString(),
          };
          c.db.restocks.push(entry);
          return entry;
        }),
      {
        preview: restockPreview,
        verify: (c, r) => r.every((x) => c.db.restocks.some((y) => digest(x) === digest(y))),
      },
    ),
    action(
      'products.discount',
      'Apply product discount',
      'products:update',
      [],
      'discounted',
      (c, rows) => {
        for (const r of rows) {
          const p = product(c.db, r.id);
          p.price = r.after;
          p.discount = c.i.percent;
        }
        return rows;
      },
      { preview: discounts, verify: priceVerify },
    ),
    action(
      'refunds.eligible',
      'Check prepaid refund eligibility',
      'refunds:execute',
      [],
      'refundable',
      (c) => eligibleRefunds(c.db, c.u).map((o) => o.id),
    ),
    action(
      'refunds.execute',
      'Issue sandbox refunds',
      'refunds:execute',
      ['refundable'],
      'refunded',
      (c, rows) =>
        rows.map((o) => {
          const key = sandboxRefund(c.db, o.id, o.amount).id;
          let r = c.db.refunds.find((r) => r.order === o.id);
          if (!r) {
            r = { id: id('REF'), order: o.id, owner: o.owner };
            c.db.refunds.push(r);
          }
          Object.assign(r, {
            key,
            status: 'Refunded',
            amount: o.amount,
            date: new Date().toISOString(),
          });
          return { ...r };
        }),
      {
        preview: (c) =>
          eligibleRefunds(c.db, c.u)
            .filter((o) => !c.i.orderId || o.id === c.i.orderId)
            .map((o) => ({
              id: o.id,
              name: o.id,
              owner: o.owner,
              amount: o.total,
              before: 'Captured',
              after: 'Refunded',
            })),
        verify: (c, r) =>
          r.every(
            (x) =>
              verifySandboxRefund(c.db, x) &&
              c.db.refunds.filter(
                (y) => y.key === x.key && y.status === 'Refunded' && y.amount === x.amount,
              ).length === 1,
          ),
      },
    ),
    action(
      'refunds.request',
      'Request a sandbox refund',
      'orders:own',
      ['order'],
      'refundRequested',
      (c, rows) => {
        const r = {
          id: id('REF'),
          order: rows[0].id,
          owner: c.u.id,
          status: 'Requested',
          amount: rows[0].amount,
          date: new Date().toISOString(),
        };
        c.db.refunds.push(r);
        return r;
      },
      {
        preview: orderPreview,
        verify: (c, r) => c.db.refunds.some((x) => x.id === r.id && x.status === 'Requested'),
      },
    ),
    action(
      'products.price',
      'Change product price',
      'products:update',
      [],
      'priceChanged',
      (c, rows) => {
        productTarget(c).price = rows[0].after;
        return rows;
      },
      {
        preview: (c) => {
          const p = productTarget(c);
          if (!c.i.price) fail('Enter a positive price.');
          return [{ id: p.id, name: p.name, before: p.price, after: c.i.price }];
        },
        verify: priceVerify,
      },
    ),
    action(
      'inventory.adjust',
      'Adjust stock level',
      'inventory:update',
      [],
      'stockChanged',
      (c, rows) => {
        const p = productTarget(c);
        p.stock = rows[0].after;
        c.db.movements.push({
          id: id('MOV'),
          product: p.id,
          delta: p.stock - rows[0].before,
          reason: 'Stock adjustment',
          date: new Date().toISOString(),
        });
        return rows;
      },
      {
        preview: (c) => {
          const p = productTarget(c);
          if (c.i.stock == null) fail('Enter a stock level.');
          return [{ id: p.id, name: p.name, before: p.stock, after: c.i.stock }];
        },
        verify: (c, r) => productTarget(c).stock === r[0].after,
      },
    ),
    ...adminActions(),
    action(
      'reports.render',
      'Generate verified report',
      'reports:generate',
      i.goals.filter((g) => g !== 'report').length
        ? i.goals.filter((g) => g !== 'report')
        : ['sales'],
      'report',
      async (c) => {
        const rows = reportRows(c.f),
          title = c.f.paymentDiagnosis
            ? 'Payment investigation ' + c.f.paymentDiagnosis.id
            : c.f.failures
              ? 'Payment failure analysis'
              : c.f.restocked
                ? 'Inventory replenishment'
                : 'Sales performance';
        const chart = c.f.failures
          ? c.f.failures.groups.map((g) => ({ label: g.method + ' / ' + g.reason, value: g.count }))
          : (c.f.top || c.f.sales?.top || []).map((p) => ({ label: p.name, value: p.units }));
        const file = await buildReport(title, rows, c.i.format, chart),
          r = {
            id: id('RPT'),
            owner: c.u.id,
            title,
            format: c.i.format,
            date: new Date().toISOString(),
            period: c.i.period,
            rows,
            hash: digest(file.toString('base64')),
            file: file.toString('base64'),
          };
        c.db.reports.push(r);
        return { id: r.id, title, format: r.format, hash: r.hash };
      },
      {
        cost: 3,
        verify: (c, r) => {
          const f = c.db.reports.find((x) => x.id === r.id);
          return !!f?.file && digest(f.file) === r.hash;
        },
      },
    ),
  ].map((a) => ({
    ...a,
    readOnly: !a.preview && !['cart.add', 'cart.clean', 'reports.render'].includes(a.id),
  }));
  return register(a, commerceOutputs);
}

function adminActions() {
  const productSchema = z
    .object({
      id: z.string().optional(),
      name: z.string().trim().min(2).max(100),
      category: z.string().max(80),
      price: z.number().int().positive().max(1e10),
      stock: z.number().int().min(0).max(100000),
      supplier: z.string().min(1),
      description: z.string().max(1000).default(''),
    })
    .strict();
  return [
    action(
      'products.save',
      'Save catalog product',
      'products:update',
      [],
      'productSaved',
      (c, [r]) => {
        const old = product(c.db, r.id);
        if (old) Object.assign(old, r.after);
        else
          c.db.products.push({
            ...r.after,
            id: r.id,
            image: '/products/accessories.jpg',
            brand: 'Workspace',
            rating: 0,
            reviews: 0,
            ram: 0,
            battery: 0,
            variant: 'Standard',
            discount: 0,
            target: 40,
            archived: false,
          });
        return { id: r.id, values: r.after };
      },
      {
        preview: (c) => {
          const data = productSchema.parse(c.payload);
          if (
            !c.db.categories.includes(data.category) ||
            !c.db.suppliers.some((s) => s.id === data.supplier)
          )
            fail('Choose an existing category and supplier.');
          if (data.id && !product(c.db, data.id)) fail('Product missing.', 404);
          return [
            {
              id: data.id || 'P-' + c.w.id,
              name: data.name,
              before: data.id ? product(c.db, data.id) : null,
              after: data,
            },
          ];
        },
        verify: (c, r) =>
          Object.entries(r.values).every(([k, v]) => product(c.db, r.id)?.[k] === v),
      },
    ),
    action(
      'products.archive',
      'Archive catalog product',
      'products:update',
      [],
      'productArchived',
      (c, [r]) => {
        product(c.db, r.id).archived = true;
        return r;
      },
      {
        preview: (c) => {
          const p = productTarget(c);
          return [{ id: p.id, name: p.name, before: 'Active', after: 'Archived' }];
        },
        verify: (c, r) => product(c.db, r.id)?.archived,
      },
    ),
    action(
      'suppliers.save',
      'Save supplier',
      'suppliers:update',
      [],
      'supplierSaved',
      (c, [r]) => {
        const s = c.db.suppliers.find((s) => s.id === r.id);
        if (s) Object.assign(s, r.after);
        else c.db.suppliers.push({ id: r.id, ...r.after });
        return r;
      },
      {
        preview: (c) => {
          const p = z
            .object({
              id: z.string().optional(),
              name: z.string().trim().min(2).max(100),
              email: z.string().email(),
            })
            .strict()
            .parse(c.payload);
          return [
            {
              id: p.id || 'S-' + c.w.id,
              name: p.name,
              before: c.db.suppliers.find((s) => s.id === p.id) || null,
              after: p,
            },
          ];
        },
        verify: (c, r) => c.db.suppliers.some((s) => s.id === r.id && s.email === r.after.email),
      },
    ),
    action(
      'categories.save',
      'Create product category',
      'products:update',
      [],
      'categorySaved',
      (c, [r]) => {
        if (!c.db.categories.includes(r.name)) c.db.categories.push(r.name);
        return r.name;
      },
      {
        preview: (c) => [{ name: z.string().trim().min(2).max(80).parse(c.payload.name) }],
        verify: (c, r) => c.db.categories.includes(r),
      },
    ),
    action(
      'users.update',
      'Update team access',
      'users:manage',
      [],
      'userUpdated',
      (c, [r]) => {
        Object.assign(
          c.db.users.find((u) => u.id === r.id),
          r.after,
        );
        return r;
      },
      {
        preview: (c) => {
          const p = z
            .object({
              id: z.string(),
              role: z.enum(['employee', 'manager', 'administrator', 'customer']),
              active: z.boolean(),
              denied: z.array(z.enum(rolePermissions.administrator)).max(32),
            })
            .strict()
            .parse(c.payload);
          const target = c.db.users.find((u) => u.id === p.id);
          if (!target || target.id === c.u.id) fail('Select a different team member.');
          return [
            {
              id: target.id,
              name: target.name,
              before: { role: target.role, active: target.active, denied: target.denied },
              after: { role: p.role, active: p.active, denied: p.denied },
            },
          ];
        },
        verify: (c, r) => {
          const u = c.db.users.find((u) => u.id === r.id);
          return (
            u.role === r.after.role &&
            u.active === r.after.active &&
            digest(u.denied) === digest(r.after.denied)
          );
        },
      },
    ),
  ];
}
