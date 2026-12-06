import { pickOrder } from './commerce.js';
import { allowed } from './auth.js';
import { inPeriod } from './calendar.js';
function context(db, u, w) {
  if (!w.session) return u.context;
  const session = db.sessions.find((s) => s.id === w.session && s.owner === u.id);
  return session ? (session.context ??= {}) : {};
}
export function onComplete({ db, u, w }) {
  if (w.facts.ranked || w.facts.matches)
    context(db, u, w).products = (w.facts.ranked || w.facts.matches).slice(
      0,
      w.intent.count || 112,
    );
}
export function bind({ db, u, w }) {
  const i = w.intent;
  if (i.goals.includes('paymentDiagnosis') && !i.paymentId && allowed(u, 'payments:read')) {
    const candidates = db.payments
      .filter((p) => p.status === 'Failed' && inPeriod(p.date, i.period, w.timezone))
      .sort((a, b) => b.date.localeCompare(a.date));
    if (candidates.length === 1) i.paymentId = candidates[0].id;
    else if (candidates.length)
      return {
        question: 'Which payment should I investigate?',
        choices: candidates.slice(0, 100).map((p) => ({
          id: p.id,
          label: [p.id, p.order, p.method].join(' · '),
          bind: { paymentId: p.id },
        })),
      };
  }
  if (i.similar) {
    const latest = db.orders
      .filter((o) => o.owner === u.id && o.status !== 'Cancelled')
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    const p = db.products.find((p) => p.id === latest?.items[0].id);
    if (!p)
      return {
        question: 'Which category would you like to explore?',
        choices: db.categories.map((category) => ({
          id: category,
          label: category,
          bind: { category, similar: false },
        })),
      };
    i.category = p.category;
  }
  const goal = i.goals.find((g) =>
    ['cancelled', 'returnRequested', 'refundRequested', 'tracked', 'orderUpdated'].includes(g),
  );
  if (goal && !i.orderId && !i.latest) {
    const rows = pickOrder(db, u, i, goal);
    if (rows.length > 1)
      return {
        question: 'Which order do you mean?',
        choices: rows.slice(0, 100).map((o) => ({
          id: o.id,
          label: o.id + ' · ' + o.items[0].name + ' · ' + o.status,
          bind: { orderId: o.id },
        })),
      };
  }
  if (i.goals.includes('discounted') && !i.percent)
    return {
      question: 'What discount percentage should be applied?',
      choices: [5, 10, 15, 20].map((n) => ({
        id: String(n),
        label: n + '%',
        bind: { percent: n },
      })),
    };
  if (i.reuse && i.goals.some((g) => ['comparison', 'cartAdded'].includes(g))) {
    const previous = i.productIds || context(db, u, w).products;
    if (previous?.length)
      return {
        facts: { matches: previous, ranked: previous.slice(0, i.count || previous.length) },
      };
    return {
      question: 'Which products should I use?',
      choices: db.categories.map((category) => ({
        id: category,
        label: category,
        bind: { category, reuse: false },
      })),
    };
  }
  return { facts: {} };
}
