import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

const families = [
  ['Laptops', 'laptop', ['Aster Book', 'Forma Air', 'Vector Studio', 'Meridian Pro'], 42000],
  ['Smartphones', 'phone', ['Orbit S', 'Vela Phone', 'Luma One', 'Arc Mobile'], 11500],
  ['Headphones', 'headphones', ['Sonic Loop', 'Pulse Studio', 'Echo Pro', 'Alto Wireless'], 3200],
  [
    'Accessories',
    'accessories',
    ['Type Mechanical', 'Forma Keys', 'Vector Board', 'Arc Keys'],
    1800,
  ],
  ['Smartwatches', 'watch', ['Pace Watch', 'Stride Active', 'Tempo Watch', 'Orbit Fit'], 4100],
  ['Home appliances', 'home', ['Aura Home', 'Forma Home', 'Alto Home', 'Luma Home'], 3600],
  ['Fashion', 'apparel', ['Field Tee', 'Everyday Crew', 'Canvas Classic', 'Form Tee'], 840],
  ['Bags', 'bag', ['Transit Pack', 'Daily Carry', 'Metro Pack', 'Trail Carry'], 1500],
];
export const catalogCategories = families.map((f) => f[0]);
export function seedState(demo = true) {
  const ids = Array.from({ length: demo ? 52 : 0 }, (_, i) => i);
  const password = bcrypt.hashSync(demo ? 'IntentFlow2026!' : randomBytes(32).toString('hex'), 10);
  const users = demo
    ? ['administrator', 'manager', 'employee', ...ids.map(() => 'customer')].map((role, i) => ({
        id: 'u' + i,
        role,
        name: ['Alex Morgan', 'Mira Rao', 'Dev Shah', 'Riya Patel'][i] || 'Shopper ' + (i - 2),
        email: (i < 4 ? [role] : ['shopper' + i])[0] + '@intentflow.demo',
        password,
        active: true,
        denied: [],
        addresses: [],
        cart: {},
        wishlist: [],
        context: {},
      }))
    : [];
  const suppliers = demo
    ? ['Northline Supply', 'Meridian Wholesale', 'Fieldwork Trading', 'Arc Distribution'].map(
        (name, i) => ({ id: 's' + i, name, email: 'orders' + i + '@supplier.example' }),
      )
    : [];
  const products = Array.from({ length: demo ? 112 : 0 }, (_, i) => {
    const [category, art, names, price] = families[i % 8],
      n = Math.floor(i / 8),
      brand = names[n % 4].split(' ')[0];
    return {
      id: 'P' + (1001 + i),
      name: names[n % 4] + ' ' + (10 + n),
      brand,
      category,
      image: '/products/' + art + '.jpg',
      description:
        'The ' +
        names[n % 4] +
        ' series from ' +
        brand +
        '. Designed for everyday use with a compact, durable finish.',
      price: (price + Math.round(price * n * 0.045)) * 100,
      stock: i % 13 === 0 ? 0 : (i * 7 + 3) % 65,
      rating: Math.round((4.1 + (13 - n) * 0.06) * 10) / 10,
      reviews: 23 + i * 3,
      ram: i % 8 < 2 ? (i % 8 === 0 ? 16 : 8) : 0,
      battery: i % 8 === 2 ? 32 + n : 0,
      variant: ['Graphite', 'Silver', 'Midnight'][n % 3],
      supplier: 's' + (i % 4),
      target: 40,
      archived: false,
      discount: 0,
    };
  });
  const orders = [],
    payments = [],
    refunds = [];
  // Two frequently purchased demo SKUs have low on-hand stock for the replenishment rehearsal.
  if (demo) {
    products.find((p) => p.id === 'P1023').stock = 4;
    products.find((p) => p.id === 'P1056').stock = 7;
  }
  if (demo)
    for (let i = 0; i < 244; i++) {
      const p = products[(i * 11) % 96],
        qty = 1 + (i % 3),
        date = new Date(Date.now() - ((i % 95) + 0.03) * 86400000).toISOString(),
        status =
          i % 19 === 0
            ? 'Cancelled'
            : i % 9 === 0
              ? 'Processing'
              : i % 7 === 0
                ? 'Shipped'
                : 'Delivered';
      const o = {
        id: 'ORD-' + (1001 + i),
        owner: 'u' + (3 + (i % 52)),
        assigned: 'u2',
        date,
        status,
        items: [{ id: p.id, name: p.name, quantity: qty, price: p.price }],
        total: p.price * qty,
        method: i % 4 === 0 ? 'Card' : 'UPI',
        address: 'Demo delivery address',
        history: [{ date, status }],
      };
      orders.push(o);
      payments.push({
        id: 'PAY-' + i,
        order: o.id,
        date,
        amount: o.total,
        method: o.method,
        status: 'Captured',
      });
      if (i % 3 === 0)
        payments.push({
          id: 'ATT-' + i,
          order: o.id,
          date: i < 15 ? new Date(Date.now() - 86400000).toISOString() : date,
          amount: o.total,
          method: i % 2 ? 'Card' : 'UPI',
          status: 'Failed',
          reason: ['Bank declined', 'Gateway timeout', 'Authentication expired'][(i % 5) % 3],
        });
    }
  // Two active orders for the demo customer's clarification path.
  for (const o of orders.filter((o) => o.owner === 'u3').slice(0, 2)) {
    o.status = 'Processing';
    o.history = [{ date: o.date, status: o.status }];
  }
  return {
    users,
    products,
    categories: demo ? [...catalogCategories] : [],
    suppliers,
    orders,
    payments,
    refunds,
    restocks: [],
    movements: [],
    reports: [],
    workflows: [],
    sessions: [],
    settings: { version: 1 },
  };
}
