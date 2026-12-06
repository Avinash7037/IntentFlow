import { randomUUID } from 'node:crypto';
export const id = (prefix) => prefix + '-' + randomUUID().slice(0, 12);
export const fail = (message, status = 400) => {
  throw Object.assign(new Error(message), { status });
};
const shop = ['products:read', 'cart:update', 'orders:own', 'profile:update'];
const staff = [
  'orders:read',
  'inventory:read',
  'reports:generate',
  'analytics:read',
  'payments:read',
  'suppliers:read',
];
export const rolePermissions = {
  customer: shop,
  employee: [...shop, ...staff, 'orders:update'],
  manager: [
    ...shop,
    ...staff,
    'analytics:fast',
    'inventory:update',
    'inventory:restock',
    'products:update',
    'orders:update',
    'suppliers:update',
  ],
  administrator: [
    ...shop,
    ...staff,
    'analytics:fast',
    'inventory:update',
    'inventory:restock',
    'products:update',
    'orders:update',
    'suppliers:update',
    'refunds:execute',
    'audit:read',
    'users:manage',
  ],
};
export const allowed = (user, perm) =>
  Boolean(
    user?.active && rolePermissions[user.role]?.includes(perm) && !user.denied?.includes(perm),
  );
export function requirePerm(user, perm) {
  if (!allowed(user, perm)) fail('Your role requires ' + perm + ' to perform this action.', 403);
}
export function ownOrders(db, u) {
  return db.orders.filter(
    (o) =>
      o.owner === u.id ||
      (allowed(u, 'orders:read') && (u.role !== 'employee' || o.assigned === u.id)),
  );
}
export function safeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    active: u.active,
    permissions: rolePermissions[u.role].filter((p) => allowed(u, p)),
    addresses: u.addresses,
  };
}
