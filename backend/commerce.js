import { day, inPeriod } from './calendar.js';
import { allowed, ownOrders, fail, requirePerm } from './auth.js';
export const product = (db, id) => db.products.find((p) => p.id === id);
export const activeProducts = (db) => db.products.filter((p) => !p.archived);
export function setCartQuantity(user, p, quantity) {
  requirePerm(user, 'cart:update');
  if (!p) fail('Product unavailable.', 404);
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 100)
    fail('Choose a quantity from 0 to 100.');
  if (quantity && (p.archived || quantity > p.stock)) fail('Insufficient stock.', 409);
  if (quantity) user.cart[p.id] = quantity;
  else delete user.cart[p.id];
  return user.cart;
}
export function searchProducts(db, i) {
  return activeProducts(db)
    .filter(
      (p) =>
        (!i.category ||
          i.category === p.category ||
          (i.category === 'Electronics' && !['Fashion', 'Bags'].includes(p.category))) &&
        (!i.productIds || i.productIds.includes(p.id)) &&
        (!i.query ||
          [p.name, p.category, p.brand].join(' ').toLowerCase().includes(i.query.toLowerCase())) &&
        (!i.maxPrice || p.price <= i.maxPrice * 100) &&
        (!i.ram || p.ram >= i.ram) &&
        (!i.battery || p.battery >= i.battery),
    )
    .sort((a, b) => b.rating - a.rating || a.price - b.price || a.id.localeCompare(b.id));
}
export function salesRecords(db, period, tz) {
  const captured = new Set(db.payments.filter((p) => p.status === 'Captured').map((p) => p.order));
  return {
    orders: db.orders
      .filter((o) => inPeriod(o.date, period, tz))
      .map((o) => ({
        owner: o.owner,
        day: day(o.date, tz),
        total: o.total,
        paid: captured.has(o.id) && !['Cancelled', 'Returned'].includes(o.status),
        items: o.items.map(({ id, quantity }) => ({ id, quantity })),
      })),
    productNames: Object.fromEntries(db.products.map((p) => [p.id, p.name])),
    failures: db.payments.filter((p) => p.status === 'Failed' && inPeriod(p.date, period, tz))
      .length,
    low: activeProducts(db).filter((p) => p.stock < 10).length,
    pendingRefunds: db.refunds.filter((r) => r.status === 'Requested').length,
  };
}
export function aggregateSales({ orders, productNames, failures, low, pendingRefunds }) {
  const paid = orders.filter((o) => o.paid);
  const revenue = paid.reduce((s, o) => s + o.total, 0),
    count = paid.length,
    tops = {},
    dates = {};
  for (const o of paid) {
    const d = o.day;
    dates[d] = (dates[d] || 0) + o.total;
    for (const l of o.items) tops[l.id] = (tops[l.id] || 0) + l.quantity;
  }
  return {
    revenue,
    orders: orders.length,
    customers: new Set(orders.map((o) => o.owner)).size,
    average: count ? Math.round(revenue / count) : 0,
    failures,
    low,
    pendingRefunds,
    top: Object.entries(tops)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([id, units]) => ({ id, name: productNames[id], units })),
    trend: Object.entries(dates)
      .sort()
      .map(([date, revenue]) => ({ date, revenue })),
  };
}
export function summary(db, period = 'all', tz = 'Asia/Kolkata') {
  return aggregateSales(salesRecords(db, period, tz));
}
export function eligibleRefunds(db, u) {
  return ownOrders(db, u).filter(
    (o) =>
      ['Cancelled', 'Returned'].includes(o.status) &&
      db.payments.some((p) => p.status === 'Captured' && p.order === o.id) &&
      !db.refunds.some((r) => r.order === o.id && r.status === 'Refunded'),
  );
}
export function pickOrder(db, u, i, kind) {
  let orders = ownOrders(db, u).filter((o) => !i.orderId || o.id === i.orderId);
  if (['cancelled', 'returnRequested', 'refundRequested', 'orderUpdated'].includes(kind))
    orders = orders.filter((o) => o.owner === u.id || allowed(u, 'orders:update'));
  if (kind === 'cancelled') orders = orders.filter((o) => o.status === 'Processing');
  if (kind === 'returnRequested')
    orders = orders.filter((o) => o.status === 'Delivered' && inPeriod(o.date, '30'));
  if (kind === 'refundRequested')
    orders = eligibleRefunds(db, u).filter(
      (o) =>
        o.owner === u.id &&
        (!i.orderId || o.id === i.orderId) &&
        !db.refunds.some((r) => r.order === o.id),
    );
  return orders.sort((a, b) => b.date.localeCompare(a.date));
}
export const safeRows = (db, u) => ({
  products: allowed(u, 'products:read') ? activeProducts(db) : [],
  categories: allowed(u, 'products:read') ? db.categories : [],
  cart: allowed(u, 'cart:update') ? u.cart : {},
  wishlist: allowed(u, 'cart:update') ? u.wishlist : [],
  orders: allowed(u, 'orders:own') || allowed(u, 'orders:read') ? ownOrders(db, u) : [],
  suppliers: allowed(u, 'suppliers:read') ? db.suppliers : [],
  payments: allowed(u, 'payments:read') ? db.payments : [],
  restocks: allowed(u, 'inventory:read') ? db.restocks : [],
  movements: allowed(u, 'inventory:read') ? db.movements : [],
  refunds: db.refunds.filter((r) => allowed(u, 'refunds:execute') || r.owner === u.id),
  reports: db.reports
    .filter((r) => allowed(u, 'reports:generate') && (r.owner === u.id || allowed(u, 'audit:read')))
    .map(({ file, ...r }) => r),
  users: allowed(u, 'users:manage')
    ? db.users.map(({ id, name, email, role, active, denied }) => ({
        id,
        name,
        email,
        role,
        active,
        denied,
      }))
    : [],
});
export function assertItems(db, cart) {
  const items = Object.entries(cart).map(([id, quantity]) => {
    const p = product(db, id);
    if (!p || p.archived || p.stock < quantity)
      fail('Insufficient inventory for ' + (p?.name || id), 409);
    return { id, name: p.name, price: p.price, quantity };
  });
  if (!items.length) fail('Your cart is empty.');
  return items;
}
