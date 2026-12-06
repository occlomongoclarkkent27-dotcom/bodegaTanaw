import { useEffect, useState } from 'react';
import { login, me, logout } from './api.js';
import ItemsPage from './ItemsPage.jsx';
import BinsPage from './BinsPage.jsx';
import Dashboard from './Dashboard.jsx';
import SupervisorOrders from './SupervisorOrders.jsx';
import PickerOrders from './PickerOrders.jsx';
import { BoxIcon, UserIcon, LockIcon, EyeIcon, EyeOffIcon, CheckIcon, HomeIcon, ClipboardIcon, LayersIcon, LogoutIcon } from './icons.jsx';

const FEATURES = [
  ['Location-sorted pick lists', 'Items ordered by aisle, rack and level to cut walking time.'],
  ['Accurate stock records', 'Inventory is deducted only when an order is packed.'],
  ['Role-based access', 'Supervisors manage; pickers handle only their assigned orders.'],
];

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try { const d = await login(username, password); onLogin(d.user ?? d); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  // Demo accounts: the "Use" buttons only fill the form; you still press Sign in.
  const fill = (u, p) => { setUsername(u); setPassword(p); setError(''); };

  return (
    <div className="loginpage">
      <div className="brandpane">
        <div className="brandtop"><span className="logomark"><BoxIcon size={22} /></span>BodegaTanaw</div>
        <div className="hero">
          <h1>Smarter picking.<br />Accurate stock.</h1>
          <p>A warehouse pick-list system for grocery distribution: organized by bin location, updated the moment an order is packed.</p>
          <ul className="features">
            {FEATURES.map(([t, d]) => (
              <li key={t}><CheckIcon size={20} /><div><b>{t}</b><small>{d}</small></div></li>
            ))}
          </ul>
        </div>
        <div className="brandfoot">© 2026 BodegaTanaw · Warehouse Pick Lists</div>
      </div>

      <div className="formpane">
        <form className="loginform" onSubmit={submit}>
          <div>
            <h2>Sign in</h2>
            <p className="muted">Enter your account to access the warehouse system.</p>
          </div>

          <label className="field">Username
            <span className="inputwrap">
              <UserIcon className="lead" size={18} />
              <input placeholder="e.g. 2026-0001" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus autoComplete="username" />
            </span>
          </label>

          <label className="field">Password
            <span className="inputwrap">
              <LockIcon className="lead" size={18} />
              <input placeholder="Enter your password" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </span>
          </label>

          {error && <div className="alert" role="alert">{error}</div>}

          <button className="primary" disabled={loading}>{loading ? <><span className="spinner" />Signing in…</> : 'Sign in'}</button>

          <div className="demo">
            <b>Demo accounts</b>
            <div className="demorow"><span>Supervisor<small>admin / admin@123</small></span><button type="button" className="ghost small" onClick={() => fill('admin', 'admin@123')}>Use</button></div>
            <div className="demorow"><span>Picker<small>2026-0001 to 2026-0005 / student@123</small></span><button type="button" className="ghost small" onClick={() => fill('2026-0001', 'student@123')}>Use</button></div>
          </div>
        </form>
      </div>
    </div>
  );
}

// Sidebar menu per role: [key, label, icon, page subtitle]. Hiding links is convenience only; PHP enforces permissions.
const MENUS = {
  supervisor: [
    ['dashboard', 'Dashboard', HomeIcon, 'Overview of inventory and orders'],
    ['orders', 'Orders', ClipboardIcon, 'Create orders and assign pickers'],
    ['items', 'Items', BoxIcon, 'Manage inventory items and stock'],
    ['bins', 'Bins', LayersIcon, 'Manage warehouse bin locations'],
  ],
  picker: [['myorders', 'My Orders', ClipboardIcon, 'Orders assigned to you']],
};

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState(null);

  // On page load, ask PHP if a session already exists.
  useEffect(() => {
    me().then((d) => setUser(d.user ?? d)).catch(() => setUser(null)).finally(() => setChecking(false));
  }, []);

  // Pick the first menu page for the role after login.
  useEffect(() => { if (user?.role) setPage(MENUS[user.role][0][0]); }, [user]);

  async function doLogout() { await logout().catch(() => {}); setUser(null); setPage(null); }

  if (checking) return <p className="center">Loading…</p>;
  if (!user?.role) return <Login onLogin={setUser} />;

  const menu = MENUS[user.role] ?? [];
  const current = menu.find((m) => m[0] === page);
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sbrand"><span className="logomark"><BoxIcon size={20} /></span><span>BodegaTanaw</span></div>
        <div className="navlabel">Menu</div>
        <nav>
          {menu.map(([key, label, Ic]) => (
            <button key={key} className={`navitem ${page === key ? 'active' : ''}`} onClick={() => setPage(key)}>
              <Ic size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="usercard">
          <div className="avatar">{initials}</div>
          <div className="uinfo"><b>{user.name}</b><small>{user.role}</small></div>
          <button className="logoutbtn" onClick={doLogout} title="Log out" aria-label="Log out"><LogoutIcon size={18} /></button>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div><h1>Hi, {user.role === 'supervisor' ? 'Supervisor' : user.name.split(' ')[0]} 👋</h1><p>{current?.[1]} · {current?.[3]}</p></div>
          <div className="topright"><div className="datechip">{today}</div><div className="avatar big">{initials}</div></div>
        </header>
        {page === 'dashboard' && <Dashboard />}
        {page === 'orders' && <SupervisorOrders />}
        {page === 'items' && <ItemsPage />}
        {page === 'bins' && <BinsPage />}
        {page === 'myorders' && <PickerOrders />}
      </main>
    </div>
  );
}