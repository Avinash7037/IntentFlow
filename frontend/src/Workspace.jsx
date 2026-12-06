import React, { useState } from 'react';
import {
  Activity,
  AudioLines,
  CheckCheck,
  CircuitBoard,
  Nfc,
  Cpu,
  GitBranch,
  History,
  Layers3,
  LibraryBig,
  ListFilter,
  Play,
  ScanLine,
  Search,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { library } from './library.js';
import { Badge, Empty, Title } from './ui.jsx';
import { when } from './api.js';

const normalize = (text) =>
  text
    .toLowerCase()
    .replaceAll('’', "'")
    .replace(/[.!?]+$/, '')
    .trim();
function templateFor(objective) {
  return library.find((entry) => normalize(entry[2]) === normalize(objective));
}

function TemplateGraphic({ category, Icon }) {
  if (category === 'Payments')
    return (
      <div className="miniature payment-mini" aria-hidden="true">
        <i />
        <b>
          <span />
          <Nfc size={14} />
        </b>
      </div>
    );
  if (category === 'Analytics')
    return (
      <div className="miniature chart-mini" aria-hidden="true">
        {[24, 43, 34, 59, 75].map((height, i) => (
          <i key={i} style={{ '--height': height + '%' }} />
        ))}
      </div>
    );
  return (
    <div className="miniature object-mini" aria-hidden="true">
      <Icon />
      <span />
    </div>
  );
}

export function Cards({ entries, onUse }) {
  return (
    <div className="playbooks">
      {entries.map(([title, category, prompt, Icon, color, description]) => (
        <button
          key={title}
          className={'playbook tone-' + color}
          onClick={() => onUse(prompt, title)}
        >
          <div className="playbook-art">
            <span className="category-tag">
              <Icon size={14} />
              {category}
            </span>
            <TemplateGraphic category={category} Icon={Icon} />
          </div>
          <div className="playbook-body">
            <h3>{title}</h3>
            <p>{description}</p>
            <span className="load-template">
              <Play size={12} /> Use template
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}

export function HistoryTable({ rows, open }) {
  return (
    <div className="historytable tablewrap">
      <table>
        <thead>
          <tr>
            <th>Workflow</th>
            <th>Status</th>
            <th>Actions</th>
            <th>Created</th>
            <th>
              <span className="visually-hidden">Inspect</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((w) => {
            const template = templateFor(w.objective),
              Icon = template?.[3] || GitBranch;
            return (
              <tr key={w.id}>
                <td>
                  <button className="runlink" title={w.objective} onClick={() => open(w.id)}>
                    <span className="runicon">
                      <Icon size={16} />
                    </span>
                    <span>{template?.[0] || w.objective}</span>
                  </button>
                </td>
                <td>
                  <Badge value={w.status} />
                </td>
                <td className="mono">{w.actions}</td>
                <td>{when(w.created)}</td>
                <td>
                  <button
                    className="iconbtn"
                    aria-label="Inspect workflow"
                    onClick={() => open(w.id)}
                  >
                    <ScanLine size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!rows.length && <Empty>Your workflows will appear here after you plan an objective.</Empty>}
    </div>
  );
}

export function Library({ useTemplate }) {
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState('All categories');
  const entries = library.filter(
    ([title, cat, prompt]) =>
      (category === 'All categories' || cat === category) &&
      [title, cat, prompt].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <Title
        name="Workflow library"
        desc="Choose an objective to edit and run in your workspace."
      />
      <div className="library-tools">
        <label className="search">
          <Search size={17} />
          <input
            aria-label="Find a template"
            placeholder="Find a template"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="category-filter">
          <ListFilter size={17} />
          <select
            aria-label="Template category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {['All categories', ...new Set(library.map((l) => l[1]))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <span aria-live="polite">
          {entries.length} {entries.length === 1 ? 'template' : 'templates'}
        </span>
      </div>
      {entries.length ? (
        <Cards entries={entries} onUse={useTemplate} />
      ) : (
        <Empty>
          No templates match these filters.{' '}
          <button
            className="textbtn"
            onClick={() => {
              setQuery('');
              setCategory('All categories');
            }}
          >
            Clear filters
          </button>
        </Empty>
      )}
    </>
  );
}

function ActivityPanel({ history, go }) {
  const verified = history.reduce((sum, w) => sum + (w.verified || 0), 0);
  const completed = history.filter((w) => w.status === 'Completed').length;
  return (
    <section className="activity-panel">
      <div className="section-title">
        <Activity size={18} />
        <h2>Workspace activity</h2>
      </div>
      <dl>
        {[
          [Workflow, 'Workflows', history.length],
          [CheckCheck, 'Completed', completed],
          [Layers3, 'Verified actions', verified],
        ].map(([Icon, label, value]) => (
          <div key={label}>
            <dt>
              <Icon size={16} />
              {label}
            </dt>
            <dd>{value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <button className="textbtn" onClick={() => go('impact')}>
        View impact analytics
      </button>
    </section>
  );
}

export default function Workspace({
  data,
  objective,
  setObjective,
  onPlan,
  busy,
  open,
  go,
  useTemplate,
  command,
}) {
  const customer = data.me.role === 'customer',
    entries = customer ? [library[3], library[8], library[10]] : library.slice(0, 3);
  const latest = data.history[0];
  return (
    <div className="studio">
      <Title
        name="Intent workspace"
        desc={
          customer
            ? 'Manage your shopping and orders with a single objective.'
            : 'Plan and run workflows across your commerce operations.'
        }
      >
        <span className="environment">
          <CircuitBoard size={15} />
          {data.demo ? 'Sandbox' : 'Operations'}
        </span>
      </Title>
      <section className="objective-studio" aria-labelledby="composer-title">
        <div className="engine-visual" aria-hidden="true">
          <img src="/workflow-engine.jpg" alt="" fetchPriority="high" />
        </div>
        <div className="composer-content">
          <div className="composer-label">
            <span>
              <AudioLines size={15} />
            </span>
            Intent engine
          </div>
          <h2 id="composer-title">
            What’s your
            <br />
            <em>objective?</em>
          </h2>
          <form
            className="studio-form"
            onSubmit={(e) => {
              e.preventDefault();
              onPlan();
            }}
          >
            <textarea
              aria-label="Your objective"
              ref={command}
              maxLength={1800}
              rows={2}
              value={objective}
              placeholder={
                customer
                  ? 'Compare three laptops and add the cheapest to my cart…'
                  : 'Investigate failed payments and prepare a report…'
              }
              onChange={(e) => setObjective(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  onPlan();
                }
              }}
            />
            <div className="composer-controls">
              <button
                type="button"
                className="example-button"
                onClick={() =>
                  useTemplate(
                    customer
                      ? entries[0][2]
                      : 'Investigate failed payments and generate a PDF report.',
                    entries[0][0],
                  )
                }
              >
                <Sparkles size={14} />
                Use an example
              </button>
              <button className="primary plan-button" disabled={busy || !objective.trim()}>
                <Play size={14} fill="currentColor" />
                {busy ? 'Planning…' : 'Plan workflow'}
              </button>
            </div>
          </form>
        </div>
        <div className="engine-foot">
          <span>
            <Cpu size={14} />
            {{ demo: 'Deterministic demo interpreter', gemini: 'Gemini interpreter', openai: 'OpenAI interpreter' }[data.provider] || 'Interpreter configuration required'}
          </span>
          <span>Shift + Enter for a new line</span>
        </div>
      </section>
      {latest && (
        <button className="trace-strip" onClick={() => open(latest.id)}>
          <span className="trace-label">
            <GitBranch size={16} />
            Latest execution
          </span>
          <b>{templateFor(latest.objective)?.[0] || latest.objective}</b>
          <span className="trace-count">
            {latest.verified} / {latest.actions} actions verified
          </span>
          <Badge value={latest.status} />
          <ScanLine size={16} />
        </button>
      )}
      <section className="studio-section">
        <div className="studio-section-head">
          <div className="section-title">
            <LibraryBig size={19} />
            <h2>Workflow templates</h2>
          </div>
          <button className="compact-button" onClick={() => go('library')}>
            View library
          </button>
        </div>
        <Cards entries={entries} onUse={useTemplate} />
      </section>
      <div className="activity-layout">
        <section className="recent-panel">
          <div className="studio-section-head">
            <div className="section-title">
              <History size={18} />
              <h2>Recent executions</h2>
            </div>
            <button className="textbtn" onClick={() => go('history')}>
              View history
            </button>
          </div>
          <HistoryTable rows={data.history.slice(0, 4)} open={open} />
        </section>
        <ActivityPanel history={data.history} go={go} />
      </div>
    </div>
  );
}
