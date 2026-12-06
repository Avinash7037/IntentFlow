import React, { useEffect, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  Plus,
  Package,
  Download,
  Filter,
  Trash2,
  SlidersHorizontal,
  ArrowUpRight,
  ClipboardList,
  BarChart3,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api, money, when } from './api.js';
import { Badge, Modal, Table, Title, Empty } from './ui.jsx';
import { HistoryTable } from './Workspace.jsx';
import reportBenchmark from './report-benchmark.json';
const names = {
  catalog: 'Storefront',
  products: 'Products',
  cart: 'Shopping cart',
  wishlist: 'Wishlist',
  orders: 'Orders',
  inventory: 'Inventory',
  suppliers: 'Suppliers',
  payments: 'Payments',
  reports: 'Reports',
  team: 'Team access',
  profile: 'Profile',
  analytics: 'Business overview',
  impact: 'Impact analytics',
  history: 'Execution history',
};
const descriptors = {
  catalog: 'Browse products and compare your shortlist.',
  products: 'Manage catalog details, pricing, and availability.',
  inventory: 'Review stock levels, supplier requests, and movements.',
  orders: 'Review order details and eligible next actions.',
  payments: 'Inspect sandbox transactions, failure reasons, and refunds.',
  team: 'Manage roles, account status, and individual permissions.',
  impact: 'Measured activity from your accessible workflow history.',
  analytics: 'Sales and inventory performance from your commerce records.',
  history: 'Inspect objectives, execution paths, and verified outcomes.',
};
function Form({ fields, onSave, submit = 'Review changes' }) {
  return (
    <form
      className="fieldform"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(Object.fromEntries(new FormData(e.currentTarget)));
      }}
    >
      {fields.map(([name, label, defaultValue, options]) => (
        <label key={name}>
          {label}
          {Array.isArray(options) ? (
            <select name={name} defaultValue={defaultValue}>
              {options.map((v) => (
                <option key={Array.isArray(v) ? v[0] : v} value={Array.isArray(v) ? v[0] : v}>
                  {Array.isArray(v) ? v[1] : v}
                </option>
              ))}
            </select>
          ) : options === 'textarea' ? (
            <textarea name={name} defaultValue={defaultValue} />
          ) : (
            <input
              name={name}
              defaultValue={defaultValue}
              required={name !== 'addresses' && name !== 'description'}
              type={options || 'text'}
              step={options === 'number' ? 'any' : undefined}
            />
          )}
        </label>
      ))}
      <button className="primary">{submit}</button>
    </form>
  );
}
function StatGrid({ values }) {
  return (
    <div className="metrics">
      {values.map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
export default function Operations({ page, data, manual, open, refresh, notify, go, scope }) {
  const [q, Q] = useState(''),
    [filter, F] = useState('All'),
    [tab, T] = useState('Overview'),
    [pageNo, N] = useState(1),
    [modal, M] = useState(null),
    [picked, P] = useState([]),
    [selectedPayment, selectPayment] = useState(null),
    [period, S] = useState('30'),
    [metric, A] = useState(null),
    [from, From] = useState(''),
    [to, To] = useState('');
  const can = (p) => data.me.permissions.includes(p);
  const customer = data.me.role === 'customer';
  const filteredIds = new URLSearchParams(window.location.search).get('ids')?.split(',');
  const paymentView = JSON.stringify([tab, q, filter, pageNo]);
  const paymentId = selectedPayment?.view === paymentView ? selectedPayment.id : undefined;
  useEffect(() => {
    scope.current = ['catalog', 'wishlist', 'products'].includes(page)
      ? {
          productIds: picked.length ? picked : filteredIds,
          category: filter === 'All' ? undefined : filter,
          query: q || undefined,
        }
      : page === 'payments' && paymentId
        ? { paymentId }
        : {};
    return () => {
      scope.current = {};
    };
  }, [page, picked, filter, q, paymentId]);
  useEffect(() => {
    let live = true;
    if (['analytics', 'impact'].includes(page))
      api(page === 'impact' ? 'evaluation' : 'analytics?period=' + period)
        .then((x) => {
          if (live) A(x);
        })
        .catch((e) => notify(e.message));
    return () => {
      live = false;
    };
  }, [page, period, data]);
  const post = async (path, body, msg) => {
    try {
      await api(path, body);
      await refresh();
      notify(msg);
      M(null);
    } catch (e) {
      notify(e.message);
    }
  };
  const plan = (goals, params = {}, payload, objective) => {
    M(null);
    return manual(objective || goals.join(' '), { goals, ...params }, payload);
  };
  const click = (label, fn) => (
    <button className="mini" onClick={fn}>
      {label}
    </button>
  );
  const item = (id) => data.products.find((p) => p.id === id);
  const search = (rows, keys) =>
    rows.filter((r) =>
      keys.some((k) =>
        String(r[k] ?? '')
          .toLowerCase()
          .includes(q.toLowerCase()),
      ),
    );
  const tool = (opts = []) => (
    <div className="toolbar">
      <label className="search">
        <Search size={16} />
        <input
          aria-label={'Search ' + names[page]}
          placeholder={'Search ' + names[page].toLowerCase() + '…'}
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            N(1);
          }}
        />
      </label>
      {opts.length > 0 && (
        <select
          aria-label="Filter"
          value={filter}
          onChange={(e) => {
            F(e.target.value);
            N(1);
          }}
        >
          {['All', ...new Set(opts)].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      )}
    </div>
  );
  const pager = (rows) => (
    <div className="pager">
      <span>{rows.length} records</span>
      <button className="secondary" disabled={pageNo <= 1} onClick={() => N(pageNo - 1)}>
        Previous
      </button>
      <span>
        {pageNo} / {Math.max(1, Math.ceil(rows.length / 16))}
      </span>
      <button
        className="secondary"
        disabled={pageNo * 16 >= rows.length}
        onClick={() => N(pageNo + 1)}
      >
        Next
      </button>
    </div>
  );
  const slice = (rows) => rows.slice((pageNo - 1) * 16, pageNo * 16);
  const productForm = (p) => (
    <Form
      fields={[
        ['name', 'Product name', p?.name],
        ['category', 'Category', p?.category, data.categories],
        ['price', 'Price in rupees', p ? p.price / 100 : 0, 'number'],
        ['stock', 'Stock quantity', p?.stock || 0, 'number'],
        ['supplier', 'Supplier', p?.supplier, data.suppliers.map((s) => [s.id, s.name])],
        ['description', 'Description', p?.description, 'textarea'],
      ]}
      onSave={(v) =>
        plan(
          ['productSaved'],
          {},
          {
            ...v,
            ...(p ? { id: p.id } : {}),
            price: Math.round(Number(v.price) * 100),
            stock: Number(v.stock),
          },
          (p ? 'Update ' : 'Create ') + v.name,
        )
      }
    />
  );
  let content, actions;
  if (['catalog', 'products', 'wishlist'].includes(page)) {
    const rows = search(data.products, ['name', 'category', 'id']).filter(
      (p) =>
        (!filteredIds || filteredIds.includes(p.id)) &&
        (filter === 'All' || filter === p.category) &&
        (page !== 'wishlist' || data.wishlist.includes(p.id)),
    );
    const add = (p) =>
      plan(['cartAdded'], { productIds: [p.id] }, undefined, 'Add ' + p.name + ' to my cart');
    if (page === 'products')
      actions = (
        <div className="actions">
          <button
            className="secondary"
            onClick={() =>
              M({
                title: 'Add category',
                body: (
                  <Form
                    fields={[['name', 'Category name', '']]}
                    onSave={(v) => plan(['categorySaved'], {}, v, 'Create category ' + v.name)}
                  />
                ),
              })
            }
          >
            Add category
          </button>
          <button
            className="primary"
            onClick={() => M({ title: 'New product', body: productForm(null) })}
          >
            <Plus size={16} />
            New product
          </button>
        </div>
      );
    const details = (p) =>
      M({
        title: p.name,
        body: (
          <>
            <img className="detailphoto" src={p.image} alt={p.category} />
            <p>{p.description}</p>
            <StatGrid
              values={[
                ['Price', money(p.price)],
                ['Available', p.stock],
                ['Rating', p.rating + ' / 5'],
              ]}
            />
            <p>
              {p.variant} · {p.reviews} reviews {p.ram ? ' · ' + p.ram + ' GB RAM' : ''}
              {p.battery ? ' · ' + p.battery + ' hours battery' : ''}
            </p>
            <div className="actions">
              <button className="primary" disabled={!p.stock} onClick={() => add(p)}>
                Add to cart
              </button>
              <button
                className="secondary"
                onClick={() => post('account/wishlist', { id: p.id }, 'Wishlist updated')}
              >
                Toggle wishlist
              </button>
            </div>
          </>
        ),
      });
    content = (
      <>
        {tool(data.categories)}
        {page === 'products' ? (
          <Table
            heads={['Product', 'Category', 'Price', 'Stock', 'Manage']}
            rows={slice(rows).map((p) => [
              <button className="itemname" onClick={() => details(p)}>
                <img src={p.image} alt="" />
                {p.name}
              </button>,
              p.category,
              money(p.price),
              p.stock,
              <div className="actions">
                {click('Edit', () => M({ title: 'Edit product', body: productForm(p) }))}
                {click('Archive', () =>
                  plan(['productArchived'], { productIds: [p.id] }, undefined, 'Archive ' + p.name),
                )}
              </div>,
            ])}
          />
        ) : (
          <>
            <div className="sectionline">
              <span>{rows.length} products</span>
              <button
                className="secondary"
                disabled={picked.length < 2}
                onClick={() =>
                  plan(
                    ['comparison'],
                    { productIds: picked, count: picked.length },
                    undefined,
                    'Compare selected products',
                  )
                }
              >
                Compare selected ({picked.length})
              </button>
            </div>
            <div className="productgrid">
              {slice(rows).map((p) => (
                <article className="pcard" key={p.id}>
                  <button className="pimg" onClick={() => details(p)}>
                    <img src={p.image} alt={p.category + ' in ' + p.variant} />
                  </button>
                  <div>
                    <small>{p.category}</small>
                    <button className="pname" onClick={() => details(p)}>
                      {p.name}
                    </button>
                    <p>
                      {money(p.price)} <span>★ {p.rating}</span>
                    </p>
                    <div className="actions">
                      <label>
                        <input
                          type="checkbox"
                          checked={picked.includes(p.id)}
                          onChange={() =>
                            P(
                              picked.includes(p.id)
                                ? picked.filter((id) => id !== p.id)
                                : [...picked, p.id],
                            )
                          }
                        />{' '}
                        Compare
                      </label>
                      <button
                        className="iconbtn"
                        aria-label={'Wishlist ' + p.name}
                        onClick={() => post('account/wishlist', { id: p.id }, 'Wishlist updated')}
                      >
                        <Heart
                          size={16}
                          fill={data.wishlist.includes(p.id) ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {!rows.length && <Empty>No products match this view.</Empty>}
          </>
        )}
        {pager(rows)}
      </>
    );
  }
  if (page === 'cart') {
    const lines = Object.entries(data.cart);
    content = (
      <>
        <Table
          heads={['Product', 'Unit price', 'Quantity', 'Subtotal', '']}
          rows={lines.map(([id, qty]) => {
            const p = item(id);
            return [
              p?.name || id,
              money(p?.price),
              <div className="qty">
                {click('−', () => post('account/cart', { id, quantity: qty - 1 }, 'Cart updated'))}
                {qty}
                {click('+', () => post('account/cart', { id, quantity: qty + 1 }, 'Cart updated'))}
              </div>,
              money((p?.price || 0) * qty),
              click('Remove', () => post('account/cart', { id, quantity: 0 }, 'Item removed')),
            ];
          })}
        />
        <div className="sectionline">
          <h3>Total {money(lines.reduce((s, [id, n]) => s + (item(id)?.price || 0) * n, 0))}</h3>
          <button
            className="primary"
            disabled={!lines.length}
            onClick={() => plan(['ordered'], {}, undefined, 'Place my sandbox order')}
          >
            Review checkout
          </button>
        </div>
        <p className="muted">Sandbox checkout uses your first saved delivery address.</p>
      </>
    );
  }
  if (page === 'profile') {
    content = (
      <div className="panel narrow">
        <Form
          fields={[
            ['name', 'Full name', data.me.name],
            [
              'addresses',
              'Delivery addresses, one per line',
              data.me.addresses.join('\n'),
              'textarea',
            ],
          ]}
          submit="Save profile"
          onSave={(v) =>
            post(
              'account/profile',
              {
                name: v.name,
                addresses: v.addresses
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              },
              'Profile saved',
            )
          }
        />
      </div>
    );
  }
  if (page === 'orders') {
    const rows = search(data.orders, ['id', 'status', 'owner']).filter(
      (o) => filter === 'All' || filter === o.status,
    );
    content = (
      <>
        {tool(data.orders.map((o) => o.status))}
        <Table
          heads={['Order', 'Placed', 'Status', 'Total', '']}
          rows={slice(rows).map((o) => [
            o.id,
            when(o.date),
            <Badge value={o.status} />,
            money(o.total),
            click('Details', () =>
              M({
                title: o.id,
                body: (
                  <>
                    <Badge value={o.status} />
                    <Table
                      heads={['Item', 'Qty', 'Price']}
                      rows={o.items.map((l) => [l.name, l.quantity, money(l.price)])}
                    />
                    <p>Delivery · {o.address}</p>
                    {o.history.map((h, i) => (
                      <p key={i}>
                        {when(h.date)} · {h.status}
                      </p>
                    ))}
                    <div className="actions">
                      {o.status === 'Processing' &&
                        click('Cancel order', () =>
                          plan(['cancelled'], { orderId: o.id }, undefined, 'Cancel ' + o.id),
                        )}
                      {o.status === 'Delivered' &&
                        click('Request return', () =>
                          plan(['returnRequested'], { orderId: o.id }, undefined, 'Return ' + o.id),
                        )}
                      {o.status === 'Cancelled' &&
                        o.owner === data.me.id &&
                        click('Request refund', () =>
                          plan(
                            ['refundRequested'],
                            { orderId: o.id },
                            undefined,
                            'Request refund for ' + o.id,
                          ),
                        )}
                      {can('orders:update') &&
                        {
                          Processing: 'Shipped',
                          Shipped: 'Delivered',
                          'Return requested': 'Returned',
                        }[o.status] &&
                        click('Advance status', () =>
                          plan(
                            ['orderUpdated'],
                            { orderId: o.id },
                            {
                              status: {
                                Processing: 'Shipped',
                                Shipped: 'Delivered',
                                'Return requested': 'Returned',
                              }[o.status],
                            },
                            'Advance ' + o.id,
                          ),
                        )}
                    </div>
                  </>
                ),
              }),
            ),
          ])}
        />
        {pager(rows)}
      </>
    );
  }
  if (page === 'inventory') {
    const rows = search(data.products, ['name', 'id']).filter(
      (p) => filter === 'All' || (filter === 'Low stock' ? p.stock < 10 : p.stock === 0),
    );
    actions = can('inventory:restock') && (
      <button
        className="primary"
        onClick={() =>
          plan(['low', 'restocked'], {}, undefined, 'Prepare low-stock restocking requests')
        }
      >
        Prepare restock
      </button>
    );
    content = (
      <>
        <div className="tabs">
          {['Overview', 'Requests', 'Movements'].map((t) => (
            <button className={tab === t ? 'active' : ''} key={t} onClick={() => T(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab === 'Overview' ? (
          <>
            {tool(['Low stock', 'Out of stock'])}
            <Table
              heads={['Product', 'Available', 'Target', 'Supplier', '']}
              rows={slice(rows).map((p) => [
                p.name,
                p.stock,
                p.target,
                data.suppliers.find((s) => s.id === p.supplier)?.name,
                can('inventory:update') &&
                  click('Adjust', () =>
                    M({
                      title: 'Adjust ' + p.name,
                      body: (
                        <Form
                          fields={[['stock', 'New stock level', p.stock, 'number']]}
                          onSave={(v) =>
                            plan(
                              ['stockChanged'],
                              { stock: Number(v.stock), productIds: [p.id] },
                              undefined,
                              'Adjust stock for ' + p.name,
                            )
                          }
                        />
                      ),
                    }),
                  ),
              ])}
            />
            {pager(rows)}
          </>
        ) : tab === 'Requests' ? (
          <Table
            heads={['Request', 'Product', 'Supplier', 'Quantity', 'Status']}
            rows={data.restocks.map((r) => [
              r.id,
              item(r.product)?.name,
              data.suppliers.find((s) => s.id === r.supplier)?.name,
              r.quantity,
              r.status,
            ])}
          />
        ) : (
          <Table
            heads={['Product', 'Quantity change', 'Reason', 'Date']}
            rows={data.movements.map((r) => [
              item(r.product)?.name,
              r.delta,
              r.reason,
              when(r.date),
            ])}
          />
        )}
      </>
    );
  }
  if (page === 'suppliers') {
    const edit = (s) =>
      M({
        title: s ? 'Edit supplier' : 'New supplier',
        body: (
          <Form
            fields={[
              ['name', 'Supplier name', s?.name],
              ['email', 'Email', s?.email, 'email'],
            ]}
            onSave={(v) =>
              plan(['supplierSaved'], {}, s ? { ...v, id: s.id } : v, 'Save supplier ' + v.name)
            }
          />
        ),
      });
    actions = can('suppliers:update') && click('New supplier', () => edit());
    content = (
      <Table
        heads={['Supplier', 'Email', 'Products', '']}
        rows={data.suppliers.map((s) => [
          s.name,
          s.email,
          data.products.filter((p) => p.supplier === s.id).length,
          can('suppliers:update') && click('Edit', () => edit(s)),
        ])}
      />
    );
  }
  if (page === 'payments') {
    const rows = search(data.payments, ['id', 'order', 'reason', 'method']).filter(
      (p) => filter === 'All' || filter === p.status,
    );
    actions = can('refunds:execute') && (
      <button
        className="primary"
        onClick={() => plan(['refunded'], {}, undefined, 'Review eligible sandbox refunds')}
      >
        Review refunds
      </button>
    );
    content = (
      <>
        <div className="tabs">
          {['Overview', 'Refunds'].map((t) => (
            <button key={t} onClick={() => T(t)} className={tab === t ? 'active' : ''}>
              {t}
            </button>
          ))}
        </div>
        {tab === 'Overview' ? (
          <>
            {tool(['Failed', 'Captured'])}
            <Table
              heads={['Transaction', 'Order', 'Method', 'Amount', 'Status', 'Reason']}
              rows={slice(rows).map((p) => [
                <label>
                  <input
                    type="radio"
                    name="payment"
                    aria-label={'Select payment ' + p.id}
                    checked={paymentId === p.id}
                    onChange={() => selectPayment({ id: p.id, view: paymentView })}
                  />{' '}
                  {p.id}
                </label>,
                p.order,
                p.method,
                money(p.amount),
                <Badge value={p.status} />,
                p.reason || '—',
              ])}
            />
            {pager(rows)}
          </>
        ) : (
          <Table
            heads={['Refund', 'Order', 'Amount', 'Status']}
            rows={data.refunds.map((r) => [r.id, r.order, money(r.amount), r.status])}
          />
        )}
      </>
    );
  }
  if (page === 'reports') {
    actions = (
      <button
        className="primary"
        onClick={() =>
          M({
            title: 'Generate report',
            body: (
              <Form
                fields={[
                  ['period', 'Period', 'lastMonth', ['yesterday', 'lastMonth', 'thisMonth', 'all']],
                  ['type', 'Report type', 'sales', ['sales', 'failures']],
                  ['format', 'Format', 'PDF', ['PDF', 'CSV']],
                ]}
                onSave={(v) =>
                  plan(
                    [v.type, 'report'],
                    { period: v.period, format: v.format },
                    undefined,
                    'Generate ' + v.type + ' report',
                  )
                }
              />
            ),
          })
        }
      >
        <Plus size={15} />
        Generate report
      </button>
    );
    content = (
      <Table
        heads={['Report', 'Format', 'Period', 'Created', '']}
        rows={data.reports
          .slice()
          .reverse()
          .map((r) => [
            r.title,
            r.format,
            r.period,
            when(r.date),
            <a className="mini" href={'/api/reports/' + r.id + '/download'}>
              Download
            </a>,
          ])}
      />
    );
  }
  if (page === 'team') {
    const edit = (u) =>
      M({
        title: 'Access for ' + u.name,
        body: (
          <Form
            fields={[
              ['role', 'Role', u.role, Object.keys(data.permissions)],
              [
                'active',
                'Account status',
                u.active ? 'Active' : 'Suspended',
                ['Active', 'Suspended'],
              ],
              ['denied', 'Restricted permissions, one per line', u.denied.join('\n'), 'textarea'],
            ]}
            onSave={(v) =>
              plan(
                ['userUpdated'],
                {},
                {
                  id: u.id,
                  role: v.role,
                  active: v.active === 'Active',
                  denied: v.denied
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                },
                'Update access for ' + u.name,
              )
            }
          />
        ),
      });
    const rows = search(data.users, ['name', 'email', 'role']);
    content = (
      <>
        {tool()}
        <Table
          heads={['Name', 'Email', 'Role', 'Status', '']}
          rows={slice(rows).map((u) => [
            u.name,
            u.email,
            u.role,
            u.active ? 'Active' : 'Suspended',
            u.id !== data.me.id && click('Edit access', () => edit(u)),
          ])}
        />
        {pager(rows)}
      </>
    );
  }
  if (page === 'analytics' && metric) {
    actions = (
      <select aria-label="Report period" value={period} onChange={(e) => S(e.target.value)}>
        {[
          ['7', 'Last 7 days'],
          ['30', 'Last 30 days'],
          ['lastMonth', 'Last month'],
          ['all', 'All time'],
        ].map(([v, k]) => (
          <option key={v} value={v}>
            {k}
          </option>
        ))}
      </select>
    );
    content = (
      <>
        <StatGrid
          values={[
            ['Revenue', money(metric.revenue)],
            ['Orders', metric.orders],
            ['Customers', metric.customers],
            ['Average order', money(metric.average)],
            ['Failed payments', metric.failures],
            ['Low-stock products', metric.low],
            ['Pending refunds', metric.pendingRefunds],
          ]}
        />
        <section className="panel">
          <h2>Revenue trend</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={metric.trend}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => Math.round(v / 100000) + 'k'} />
              <Tooltip formatter={money} />
              <Area dataKey="revenue" fill="#fce6dc" stroke="#dd6a40" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </section>
        <h2>Top-selling products</h2>
        <Table heads={['Product', 'Units sold']} rows={metric.top.map((p) => [p.name, p.units])} />
      </>
    );
  }
  if (page === 'impact' && metric)
    content = (
      <>
        <StatGrid
          values={[
            ['Workflows', metric.workflows],
            ['Completed', metric.completed],
            ['Permission denials', metric.denied],
            ['Workflow interactions', metric.interactions],
            ['Page visits', metric.pages],
            [
              'Completion rate',
              Math.round((100 * metric.completed) / (metric.workflows || 1)) + '%',
            ],
            ['Backend actions', metric.actions],
            ['Verified actions', metric.verified],
            ['Recovery events', metric.recoveries],
            ['Planning time', metric.planningMs.toFixed(1) + ' ms'],
            ['Action execution', metric.executionMs.toFixed(1) + ' ms'],
            ['AI tokens', metric.tokens],
          ]}
        />
        <div className="panel">
          <h2>Payment report comparison</h2>
          <p className="muted">
            One recorded browser rehearsal per route, from the workspace to a downloaded PDF of
            yesterday’s failed payments. Each button or link activation and each changed field
            counts once. Both reports contained the same metrics.
          </p>
          <Table
            heads={['Route', 'User interactions', 'Distinct pages', 'Verified actions', 'Outcome']}
            rows={reportBenchmark.map((row) => [
              row.route,
              row.interactions,
              row.pages,
              row.actions,
              <Badge value={row.status} />,
            ])}
          />
        </div>
        <div className="panel">
          <h2>Path optimization</h2>
          <p>
            Inspect a workflow’s Planner tab to see the selected path, costs and excluded actions.
          </p>
          <HistoryTable rows={data.history.slice(0, 5)} open={open} />
        </div>
      </>
    );
  if (page === 'history') {
    const rows = search(data.history, ['objective', 'id', 'status']).filter(
      (w) =>
        (filter === 'All' || w.status === filter) &&
        (!from || w.created.slice(0, 10) >= from) &&
        (!to || w.created.slice(0, 10) <= to),
    );
    content = (
      <>
        {tool(data.history.map((w) => w.status))}
        <div className="datefilter">
          <label>
            From <input type="date" value={from} onChange={(e) => From(e.target.value)} />
          </label>
          <label>
            Through <input type="date" value={to} onChange={(e) => To(e.target.value)} />
          </label>
        </div>
        <HistoryTable rows={slice(rows)} open={open} />
        {pager(rows)}
      </>
    );
  }
  return (
    <>
      <Title name={names[page]} desc={descriptors[page]}>
        {actions}
      </Title>
      {content}
      {modal && (
        <Modal title={modal.title} onClose={() => M(null)}>
          {modal.body}
        </Modal>
      )}
    </>
  );
}
