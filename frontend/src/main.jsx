import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import {
  Command,
  LayoutDashboard,
  Workflow,
  History,
  ChartNoAxesCombined,
  Package,
  Boxes,
  ShoppingBag,
  WalletCards,
  FileText,
  Users,
  Store,
  Heart,
  ShoppingCart,
  UserRound,
  Truck,
  BookOpen,
  ChevronDown,
  ChevronsUpDown,
  ChevronRight,
  SquareTerminal,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  Search,
  PanelLeft,
  Layers3,
  LayoutGrid,
  Activity,
  GitBranch,
  ArrowUpRight,
  ShieldCheck,
  Terminal,
  Check,
  Settings2,
  LifeBuoy,
} from 'lucide-react';
import { api } from './api.js';
import Workspace, { Library } from './Workspace.jsx';
import Welcome from './Welcome.jsx';
import { Modal, Busy, Title } from './ui.jsx';
import './style.css';
import './studio.css';
const Run = lazy(() => import('./Run.jsx')),
  Operations = lazy(() => import('./Operations.jsx'));
const work = [
  ['workspace', 'Intent workspace', SquareTerminal],
  ['library', 'Workflow library', LayoutGrid],
  ['history', 'Execution history', History],
  ['impact', 'Impact analytics', ChartNoAxesCombined],
];
const ops = [
  ['analytics', 'Overview', LayoutDashboard, 'analytics:read'],
  ['products', 'Products', Package, 'products:update'],
  ['inventory', 'Inventory', Boxes, 'inventory:read'],
  ['orders', 'Orders', ShoppingBag],
  ['payments', 'Payments', WalletCards, 'payments:read'],
  ['reports', 'Reports', FileText, 'reports:generate'],
  ['suppliers', 'Suppliers', Truck, 'suppliers:read'],
  ['team', 'Team access', Users, 'users:manage'],
];
const shop = [
  ['catalog', 'Storefront', Store],
  ['cart', 'Shopping cart', ShoppingCart],
  ['wishlist', 'Wishlist', Heart],
  ['profile', 'Profile', UserRound],
];
const keychain = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});
function Logo() {
  return (
    <div className="brand">
      <img src="/mark.svg" alt="" />
      <strong>IntentFlow</strong>
    </div>
  );
}
function Auth({ done, demo }) {
  const [reg, R] = useState(false),
    [err, E] = useState('');
  return (
    <div className="authpage">
      <div className="authcard">
        <Logo />
        <h1>{reg ? 'Create an account' : 'Welcome back'}</h1>
        <form
          className="fieldform"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api(
                'auth/' + (reg ? 'register' : 'login'),
                Object.fromEntries(new FormData(e.currentTarget)),
              );
              done();
            } catch (e) {
              E(e.message);
            }
          }}
        >
          {reg && (
            <label>
              Full name
              <input name="name" required />
            </label>
          )}
          <label>
            Email
            <input type="email" name="email" required autoComplete="email" />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              minLength={reg ? 10 : 1}
              autoComplete={reg ? 'new-password' : 'current-password'}
            />
          </label>
          {err && <p role="alert">{err}</p>}
          <button className="primary">{reg ? 'Create customer account' : 'Sign in'}</button>
        </form>
        <button className="textbtn" onClick={() => R(!reg)}>
          {reg ? 'Sign in instead' : 'Create a customer account'}
        </button>
        {demo && (
          <button
            className="secondary"
            onClick={async () => {
              await api('auth/demo', { role: 'administrator' });
              done();
            }}
          >
            Enter demo workspace
          </button>
        )}
      </div>
    </div>
  );
}
function App() {
  const navigate = useNavigate(),
    location = useLocation(),
    qc = useQueryClient(),
    page = location.pathname.split('/')[1] || 'workspace';
  const [auth, setAuth] = useState(null),
    [isDemo, setDemo] = useState(false),
    [bootError, setBootError] = useState(''),
    [objective, setObjective] = useState(''),
    [busy, B] = useState(false),
    [run, R] = useState(null),
    [more, M] = useState(null),
    [hamb, H] = useState(false),
    [toast, T] = useState(''),
    [inject, I] = useState(false),
    [dark, D] = useState(localStorage.getItem('if-theme') === 'dark');
  const scope = useRef({}),
    command = useRef(null),
    runRef = useRef(null),
    lock = useRef(false);
  const notify = (s) => T(s),
    go = (p) => {
      navigate(p === 'workspace' ? '/' : '/' + p);
      H(false);
      M(null);
    };
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const h = await api('health');
        if (!live) return;
        setDemo(h.demo);
        let u;
        try {
          u = await api('auth/me');
        } catch {
          try {
            await api('auth/refresh', {});
            u = await api('auth/me');
          } catch {
            if (h.demo && !sessionStorage.getItem('if-logout'))
              u = await api('auth/demo', { role: 'administrator' });
          }
        }
        if (live) setAuth(u || false);
      } catch (e) {
        if (live) setBootError(e.message);
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('if-theme', dark ? 'dark' : 'light');
  }, [dark]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => T(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  const query = useQuery({
    queryKey: ['workspace', auth?.id],
    queryFn: () => api('workspace'),
    enabled: !!auth,
  });
  const data = query.data;
  const refresh = () => qc.invalidateQueries({ queryKey: ['workspace'] });
  useEffect(() => {
    if (auth?.id) api('visits', { page }).catch(() => {});
  }, [page, auth?.id]);
  useEffect(() => {
    runRef.current = run?.id;
  }, [run]);
  useEffect(() => {
    if (!auth) return;
    const socket = io({ transports: ['websocket', 'polling'] });
    let latest = 0;
    const onEvent = async ({ id }) => {
      const ticket = ++latest;
      if (runRef.current === id) {
        try {
          const w = await api('workflows/' + id);
          if (ticket === latest && runRef.current === id) R(w);
        } catch {}
      }
    };
    socket.on('workflow', onEvent);
    return () => socket.disconnect();
  }, [auth]);
  function focus() {
    if (page === 'workspace') {
      command.current?.focus();
    } else M('command');
  }
  useEffect(() => {
    const fn = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        focus();
      }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [page]);
  async function task(fn) {
    if (lock.current) return;
    lock.current = true;
    B(true);
    try {
      return await fn();
    } catch (e) {
      notify(e.message);
    } finally {
      B(false);
      lock.current = false;
    }
  }
  function make(text, intent, payload) {
    if (!text.trim()) {
      focus();
      return;
    }
    return task(async () => {
      const w = await api('workflows/plan', {
        objective: text,
        intent,
        payload,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        page,
        scope: scope.current,
        key: crypto.randomUUID(),
        inject,
      });
      I(false);
      R(w);
      M(null);
      await refresh();
    });
  }
  const act = (op, body = {}) =>
    task(async () => {
      const w = await api('workflows/' + run.id + '/' + op, body);
      R(w);
      await refresh();
    });
  const open = (id) => task(async () => R(await api('workflows/' + id)));
  async function signed() {
    sessionStorage.removeItem('if-logout');
    R(null);
    M(null);
    const u = await api('auth/me');
    qc.clear();
    setAuth(u);
    setObjective('');
    go('workspace');
  }
  const useTemplate = (text, title) => {
    go('workspace');
    setObjective(text);
    I(title === 'Recovery rehearsal');
    setTimeout(() => command.current?.focus(), 0);
  };
  if (bootError || query.isError)
    return (
      <div className="authpage">
        <div className="panel">
          <Logo />
          <h2>Workspace unavailable</h2>
          <p>{bootError || query.error.message}</p>
          <button className="primary" onClick={() => window.location.reload()}>
            Reconnect
          </button>
        </div>
      </div>
    );
  if (page === 'welcome') return <Welcome enter={() => go('workspace')} tryObjective={useTemplate} />;
  if (auth === false) return <Auth done={signed} demo={isDemo} />;
  if (!data)
    return (
      <div className="authpage">
        <div>
          <Logo />
          <Busy />
        </div>
      </div>
    );
  const customer = data.me.role === 'customer',
    permitted = ops.filter((x) => !x[3] || data.me.permissions.includes(x[3]));
  const links = [...work, ...permitted, ...shop, ['guide', 'Workspace guide', BookOpen]];
  const heading = links.find((v) => v[0] === page)?.[1] || 'Workspace';
  const group = (name, items) => (
    <div className="navgroup">
      <div className="navlabel">{name}</div>
      {items.map(([id, title, Icon]) => (
        <button
          key={id}
          className={'navitem ' + (page === id ? 'selected' : '')}
          onClick={() => go(id)}
          aria-current={page === id ? 'page' : undefined}
        >
          <Icon size={17} />
          <span>{title}</span>
          {page === id && <span className="navdot" />}
        </button>
      ))}
    </div>
  );
  return (
    <div className="shell">
      {hamb && <button className="shade" aria-label="Close navigation" onClick={() => H(false)} />}
      <aside className={hamb ? 'visible' : ''}>
        <Logo />
        <button className="workspacepicker" onClick={() => M('account')}>
          <span className="shopicon">
            <Store size={17} />
          </span>
          <span>
            <b>{customer ? 'Customer workspace' : 'Commerce workspace'}</b>
            <small>{isDemo ? 'Sandbox environment' : 'Operations environment'}</small>
          </span>
          <ChevronsUpDown size={13} />
        </button>
        <nav>
          {group('Workspace', work)}
          {group(
            customer ? 'Shopping' : 'Commerce',
            customer
              ? [shop[0], shop[1], shop[2], permitted.find((x) => x[0] === 'orders')]
              : permitted.slice(0, 6),
          )}
          {!customer && group('Manage', [...permitted.slice(6), shop[0]])}
        </nav>
        <div className="railbottom">
          <button onClick={() => go('guide')} className="navitem">
            <BookOpen size={17} />
            Workspace guide
          </button>
          <button className="account" onClick={() => M('account')}>
            <span className="avatar">
              {data.me.name
                .split(' ')
                .map((s) => s[0])
                .slice(0, 2)
                .join('')}
            </span>
            <span>
              <b>{data.me.name}</b>
              <small>{data.me.role}</small>
            </span>
            <ChevronsUpDown size={14} />
          </button>
        </div>
      </aside>
      <div className="main">
        <header>
          <button className="mobile iconbtn" aria-label="Open navigation" onClick={() => H(true)}>
            <Menu size={20} />
          </button>
          <div className="crumb">
            <Layers3 size={16} />
            <span>Workspace</span>
            <span className="slash">/</span>
            <b>{heading}</b>
          </div>
          <div className="topactions">
            <button className="quick" onClick={focus}>
              <Search size={14} />
              <span>Quick command</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className="headsep" />
            <button className="iconbtn" onClick={() => D(!dark)} aria-label="Toggle color theme">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>
        <main>
          <Suspense fallback={<Busy />}>
            {page === 'workspace' ? (
              <Workspace
                {...{ data, objective, setObjective, busy, open, go, useTemplate, command }}
                onPlan={() => make(objective)}
              />
            ) : page === 'library' ? (
              <Library useTemplate={useTemplate} customer={customer} />
            ) : page === 'guide' ? (
              <>
                <Title
                  name="Workspace guide"
                  desc="Use IntentFlow to turn an objective into verified application changes."
                />
                <div className="panel guide">
                  <h2>From intent to action.</h2>
                  <p>
                    Enter a goal from any page using Ctrl K. The interpreter extracts your
                    constraints and the planner searches registered actions. Review the workflow,
                    execute it, and approve sensitive changes when prompted.
                  </p>
                  <h3>Try the commerce workspace</h3>
                  <p>
                    Investigate failed payments, compare sales periods or replenish inventory.
                    Customers can compare products, manage their cart and track orders using the
                    same engine.
                  </p>
                  <h3>Inspect an execution</h3>
                  <p>
                    Open an execution to inspect the dependency graph, permission checks, approvals
                    and verification. The Planner tab shows candidate paths and their costs.
                  </p>
                  <button className="primary" onClick={() => go('library')}>
                    Explore workflow templates
                  </button>
                </div>
              </>
            ) : links.some((x) => x[0] === page) ? (
              <Operations
                key={page}
                {...{ page, data, manual: make, open, refresh, notify, go, scope }}
              />
            ) : (
              <>
                <Title name="Page unavailable" />
                <button className="secondary" onClick={() => go('workspace')}>
                  Return to workspace
                </button>
              </>
            )}
          </Suspense>
        </main>
      </div>
      {more === 'command' && (
        <Modal title="Quick command" onClose={() => M(null)}>
          <form
            className="fieldform"
            onSubmit={(e) => {
              e.preventDefault();
              make(objective);
            }}
          >
            <label>
              Your objective
              <textarea
                autoFocus
                required
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Describe what you want to accomplish"
              />
            </label>
            <button className="primary" disabled={busy}>
              Plan workflow
            </button>
          </form>
        </Modal>
      )}
      {more === 'account' && (
        <Modal title="Workspace account" onClose={() => M(null)}>
          <h3>{data.me.name}</h3>
          <p>
            {data.me.email} · {data.me.role}
          </p>
          <div className="actions">
            {shop.map(([id, n]) => (
              <button className="secondary" key={id} onClick={() => go(id)}>
                {n}
              </button>
            ))}
          </div>
          {isDemo && (
            <>
              <h3>Switch demo role</h3>
              <div className="choices">
                {['administrator', 'manager', 'employee', 'customer'].map((role) => (
                  <button
                    key={role}
                    className="secondary"
                    onClick={() =>
                      task(async () => {
                        await api('auth/demo', { role });
                        await signed();
                      })
                    }
                  >
                    {role}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            className="textbtn"
            onClick={async () => {
              await api('auth/logout', {});
              sessionStorage.setItem('if-logout', '1');
              qc.clear();
              setAuth(false);
              M(null);
              R(null);
            }}
          >
            <LogOut size={15} />
            Sign out
          </button>
        </Modal>
      )}
      {run && (
        <Suspense fallback={null}>
          <Run
            key={run.id}
            w={run}
            onNavigate={(p) => {
              R(null);
              go(p);
            }}
            {...{ data, busy, act }}
            close={() => R(null)}
          />
        </Suspense>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
          <button aria-label="Dismiss notification" onClick={() => T('')}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={keychain}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>,
);
