import React, { useState, useMemo } from 'react';
import { ReactFlow, Background, Controls, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Play,
  Check,
  Download,
  ShieldCheck,
  GitBranch,
  ListChecks,
  Clock3,
  AlertCircle,
  Route,
  Timer,
  CheckCheck,
  ChevronRight,
} from 'lucide-react';
import { Badge, Modal, Table, Empty } from './ui.jsx';
import { money, when } from './api.js';
function Value({ v }) {
  return typeof v === 'object' ? <pre>{JSON.stringify(v, null, 2)}</pre> : String(v ?? '—');
}
function Graph({ w }) {
  const [node, set] = useState(null);
  const inspected = w.steps.find((step) => step.id === node);
  const graph = useMemo(() => {
    const origins = {},
      layers = {},
      nextRow = {},
      nodes = [],
      edges = [];
    for (const [idx, s] of w.steps.entries()) {
      const parents = [...new Set(s.needs.map((f) => origins[f]).filter(Boolean))];
      const level = parents.length ? Math.max(...parents.map((p) => layers[p])) + 1 : 0;
      layers[s.id] = level;
      const row = nextRow[level] || 0;
      nextRow[level] = row + 1;
      nodes.push({
        id: s.id,
        position: { x: level * 215, y: row * 94 },
        data: {
          label: (
            <div>
              <strong>
                {idx + 1}. {s.label}
              </strong>
              <small>
                {s.status} · cost {s.cost}
              </small>
            </div>
          ),
        },
        style: { width: 175, borderColor: s.status === 'Verified' ? '#30946c' : '#a8ada7' },
        sourcePosition: 'right',
        targetPosition: 'left',
      });
      for (const parent of parents)
        edges.push({
          id: parent + '-' + s.id,
          source: parent,
          target: s.id,
          markerEnd: { type: MarkerType.ArrowClosed },
        });
      for (const f of s.gives) origins[f] = s.id;
    }
    return { nodes, edges };
  }, [w.steps]);
  return (
    <>
      <div className="graph">
        <ReactFlow
          {...graph}
          fitView
          nodesDraggable={false}
          nodesConnectable={false}
          onNodeClick={(_, n) => set(n.id)}
        >
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      <label className="graph-picker">
        Inspect an action
        <select value={node || ''} onChange={(e) => set(e.target.value)}>
          <option value="">Choose an action</option>
          {w.steps.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      {inspected && (
        <div className="notice">
          <b>{inspected.label}</b>
          <span>{inspected.permission}</span>
          <span>
            {inspected.durationMs != null ? inspected.durationMs + ' ms' : 'Awaiting execution'}
          </span>
          <span>
            {inspected.risk || (inspected.sensitive ? 'Approval required' : 'No approval required')}
          </span>
        </div>
      )}
    </>
  );
}
export function Results({ r, data }) {
  const out = [];
  const savedReport = r.report && data.reports?.find((report) => report.id === r.report.id);
  if (r.comparison || r.matches) {
    const rows =
      r.comparison || r.matches.map((id) => data.products.find((p) => p.id === id)).filter(Boolean);
    out.push(
      <Table
        key="products"
        heads={['Product', 'Price', 'Rating', 'Stock', ...(r.comparison ? ['RAM', 'Battery'] : [])]}
        rows={rows.slice(0, 40).map((p) => [
          <span className="comparison-product">
            {p.image && <img src={p.image} alt="" />}
            {p.name}
          </span>,
          money(p.price),
          p.rating,
          p.stock,
          ...(r.comparison
            ? [p.ram ? p.ram + ' GB' : '—', p.battery ? p.battery + ' h' : '—']
            : []),
        ])}
      />,
    );
  }
  if (r.cartAdded)
    out.push(
      <p key="cart" className="notice success">
        <Check size={16} /> {r.cartAdded.name} is in your cart. Quantity {r.cartAdded.quantity}.
      </p>,
    );
  if (r.paymentDiagnosis) {
    const p = r.paymentDiagnosis;
    out.push(
      <div key="payment-diagnosis">
        <h3>
          {p.id} · {p.status}
        </h3>
        <p>
          {p.reason ||
            (p.status === 'Failed'
              ? 'The processor supplied no failure reason.'
              : 'This payment has no recorded failure.')}
        </p>
        <Table
          heads={['Order', 'Method', 'Amount', 'Recorded at']}
          rows={[[p.order, p.method, money(p.amount), when(p.date)]]}
        />
      </div>,
    );
  }
  if (r.failures)
    out.push(
      <div key="fail">
        <div className="result-stats">
          <div>
            <small>Failed payments</small>
            <strong>{r.failures.count}</strong>
          </div>
          <div>
            <small>Affected value</small>
            <strong>{money(r.failures.amount)}</strong>
          </div>
        </div>
        <Table
          heads={['Method', 'Recorded reason', 'Failures', 'Affected value']}
          rows={r.failures.groups.map((g) => [g.method, g.reason, g.count, money(g.amount)])}
        />
        <div className="bars">
          {r.failures.groups.map((g) => (
            <div key={g.method + g.reason}>
              <span>
                {g.reason} · {g.method}
              </span>
              <i
                style={{
                  width: Math.max(4, (g.count / Math.max(1, r.failures.count)) * 100) + '%',
                }}
              />
              {g.count}
            </div>
          ))}
        </div>
      </div>,
    );
  if (r.sales)
    out.push(
      <div key="sales" className="metrics">
        <div>
          <small>Revenue</small>
          <strong>{money(r.sales.revenue)}</strong>
        </div>
        <div>
          <small>Orders</small>
          <strong>{r.sales.orders}</strong>
        </div>
        {r.sales.previous && (
          <div>
            <small>Growth</small>
            <strong>{r.sales.growth ?? '—'}%</strong>
          </div>
        )}
      </div>,
    );
  if (savedReport?.rows?.length)
    out.push(
      <details key="report-preview" className="preview-report">
        <summary>Preview report data</summary>
        <Table heads={['Metric', 'Value']} rows={savedReport.rows} />
      </details>,
    );
  if (r.report)
    out.push(
      <a
        className="secondary download"
        key="report"
        href={'/api/reports/' + r.report.id + '/download'}
      >
        <Download size={16} />
        Download {r.report.format} · {r.report.title}
      </a>,
    );
  for (const key of Object.keys(r).filter(
    (k) =>
      ![
        'comparison',
        'matches',
        'cartAdded',
        'report',
        'sales',
        'failures',
        'paymentDiagnosis',
      ].includes(k),
  )) {
    const v = r[key];
    if (Array.isArray(v) && v[0] && typeof v[0] === 'object') {
      const keys = Object.keys(v[0]).filter(
        (k) => !['image', 'owner', 'history', 'items', 'target'].includes(k),
      );
      out.push(
        <Table
          key={key}
          heads={keys}
          rows={v.map((row) => keys.map((k) => <Value v={row[k]} />))}
        />,
      );
    } else
      out.push(
        <div key={key} className="notice">
          <b>{key}</b>
          <Value v={v} />
        </div>,
      );
  }
  return <div className="resultstack">{out}</div>;
}
export default function Run({ w, data, close, act, busy, onNavigate }) {
  const [tab, setTab] = useState('Overview'),
    [value, setValue] = useState('');
  const owned = w.owner === data.me.id;
  const priceReview = ['products.discount', 'products.price'].includes(w.steps[w.index]?.id);
  return (
    <Modal title="Workflow details" onClose={close} wide>
      <section className="run-banner">
        <div className="runmeta">
          <span className="mono">{w.id}</span>
          <Badge value={w.status} />
        </div>
        <h2 className="objective">{w.objective}</h2>
        <div className="run-facts">
          <span>
            <CheckCheck size={15} />
            <b>
              {w.steps.filter((s) => s.status === 'Verified').length} / {w.steps.length}
            </b>{' '}
            actions verified
          </span>
          {w.plan?.cost != null && (
            <span>
              <Route size={15} /> Plan cost <b>{w.plan.cost}</b>
            </span>
          )}
          {w.planningMs != null && (
            <span>
              <Timer size={15} /> Planned in <b>{w.planningMs} ms</b>
            </span>
          )}
        </div>
      </section>
      <div className="tabs">
        {['Overview', 'Graph', 'Audit trail', 'Planner'].map((t) => (
          <button
            key={t}
            aria-pressed={t === tab}
            className={t === tab ? 'active' : ''}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'Overview' && (
        <>
          {w.error && (
            <div className="notice warn">
              <AlertCircle size={17} />
              {w.error}
            </div>
          )}
          {w.status === 'Clarification' && (
            <div className="approval">
              <h3>{w.question}</h3>
              {w.choices?.length ? (
                <div className="choices">
                  {w.choices.map((c) => (
                    <button
                      className="secondary"
                      key={c.id}
                      disabled={busy || !owned}
                      onClick={() => act('clarify', { choice: c.id })}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    act('clarify', { text: value });
                  }}
                >
                  <label>
                    Revised objective
                    <input required value={value} onChange={(e) => setValue(e.target.value)} />
                  </label>
                  <button className="primary" disabled={busy || !owned}>
                    Continue
                  </button>
                </form>
              )}
            </div>
          )}
          {w.approval && w.status === 'Awaiting approval' && (
            <section className="approval">
              <h3>
                <ShieldCheck size={18} /> Review proposed changes
              </h3>
              <p>
                {w.approval.action} · {w.approval.count} affected records · {w.approval.permission}
              </p>
              <div className="approvalrows">
                {w.approval.rows.map((r, i) => (
                  <div key={i}>
                    <b>{r.name || r.id}</b>
                    <span>
                      {r.before != null && (
                        <>
                          <Value v={priceReview ? money(r.before) : r.before} /> →{' '}
                        </>
                      )}
                      <Value
                        v={
                          priceReview
                            ? money(r.after)
                            : (r.after ?? r.items ?? r.quantity ?? 'Create')
                        }
                      />
                      {r.amount != null ? ' · ' + money(r.amount) : ''}
                      {r.total != null ? ' · ' + money(r.total) : ''}
                    </span>
                  </div>
                ))}
              </div>
              <p className="muted">
                Approval expires {when(w.approval.expires)}.
                {w.steps[w.index]?.id === 'products.save'
                  ? ' Product record prices use paise.'
                  : ''}
              </p>
              {owned && (
                <div className="actions">
                  <button
                    disabled={busy}
                    className="primary"
                    onClick={() => act('approve', { token: w.approval.token })}
                  >
                    <Check size={15} />
                    Approve changes
                  </button>
                  <button disabled={busy} className="secondary" onClick={() => act('reject')}>
                    Reject
                  </button>
                </div>
              )}
            </section>
          )}
          {!!Object.keys(w.results || {}).length && (
            <>
              <Results r={w.results} data={data} />
              <div className="actions">
                {w.results.cartAdded && (
                  <button className="secondary" onClick={() => onNavigate('cart')}>
                    View updated cart
                  </button>
                )}
                {(w.results.matches || w.results.comparison) && (
                  <button
                    className="secondary"
                    onClick={() =>
                      onNavigate(
                        'catalog?ids=' +
                          (w.results.matches || w.results.comparison.map((p) => p.id)).join(','),
                      )
                    }
                  >
                    View matching products
                  </button>
                )}
              </div>
            </>
          )}
          {!!w.steps.length && (
            <>
              <div className="sectionline">
                <h3>Execution plan</h3>
                <span className="muted">
                  {w.steps.length} actions · cost {w.plan.cost}
                </span>
              </div>
              <div className="steps">
                {w.steps.map((s, i) => (
                  <div key={s.id}>
                    <span className={'stepnum ' + (s.status === 'Verified' ? 'done' : '')}>
                      {s.status === 'Verified' ? <Check size={14} /> : i + 1}
                    </span>
                    <span>
                      <b>{s.label}</b>
                      <small>
                        {s.permission}
                        {s.sensitive ? ' · approval required' : ''}
                      </small>
                    </span>
                    <span className="stepstatus">{s.status}</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {owned && (
            <div className="actions">
              {['Planned', 'Running', 'Paused'].includes(w.status) && (
                <button className="primary" disabled={busy} onClick={() => act('execute')}>
                  <Play size={15} />
                  {busy
                    ? 'Executing…'
                    : w.status !== 'Planned'
                      ? 'Resume workflow'
                      : 'Execute workflow'}
                </button>
              )}
              {['Planned', 'Running'].includes(w.status) && (
                <button className="secondary" disabled={busy} onClick={() => act('pause')}>
                  Pause workflow
                </button>
              )}
              {w.status === 'Failed' && (
                <button className="secondary" disabled={busy} onClick={() => act('retry')}>
                  Retry from checkpoint
                </button>
              )}
              {['Planned', 'Running', 'Paused', 'Clarification'].includes(w.status) && (
                <button className="secondary" onClick={() => act('cancel')}>
                  Cancel workflow
                </button>
              )}
            </div>
          )}
        </>
      )}
      {tab === 'Graph' &&
        (w.steps.length ? <Graph w={w} /> : <Empty>No actions have been planned.</Empty>)}
      {tab === 'Audit trail' && (
        <div className="timeline">
          {w.events.map((e, i) => (
            <div key={i}>
              <span className="eventdot" />
              <div>
                <small>
                  {when(e.at)} · {e.type}
                </small>
                <b>{e.message}</b>
                {e.changes && (
                  <details>
                    <summary>Resource changes</summary>
                    <pre>{JSON.stringify(e.changes, null, 2)}</pre>
                  </details>
                )}
                {e.action && (
                  <code>
                    {e.action} {e.durationMs != null ? ' · ' + e.durationMs + ' ms' : ''}
                  </code>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'Planner' && (
        <>
          <h3>Path selection</h3>
          <p>
            {w.provider} · {w.plan?.visited || 0} states explored · {w.planningMs || 0} ms
          </p>
          {w.plan?.candidates?.map((c, i) => (
            <section className={'plan-candidate ' + (i === 0 ? 'chosen' : '')} key={i}>
              <b>
                {i === 0 ? 'Selected' : 'Alternative'} · cost {c.cost}
              </b>
              <div>
                {c.path.map((action, index) => (
                  <React.Fragment key={action}>
                    {index > 0 && <ChevronRight size={13} />}
                    <code>{action}</code>
                  </React.Fragment>
                ))}
              </div>
            </section>
          ))}
          {w.plan?.excluded?.map((e) => (
            <p key={e.id} className="muted">
              {e.id} · {e.reason}
            </p>
          ))}
          <details className="intent-code">
            <summary>Structured interpretation</summary>
            <pre>{JSON.stringify(w.intent, null, 2)}</pre>
          </details>
        </>
      )}
    </Modal>
  );
}
