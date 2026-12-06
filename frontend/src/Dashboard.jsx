import { useEffect, useState } from 'react';
import { api, rows } from './api.js';
import { BoxIcon, ClipboardIcon, TrendIcon, AlertIcon } from './icons.jsx';

const COLORS = { pending: '#9db7c9', picking: '#e0a100', packed: '#2f7d57', cancelled: '#b42318' };
const LOW = 10; // items with this many units or fewer count as low stock

function Stat({ icon: Ic, tone, label, value, sub }) {
  return (
    <div className="stat">
      <span className={`ico ${tone}`}><Ic size={20} /></span>
      <div><small>{label}</small><b>{value}</b><em>{sub}</em></div>
    </div>
  );
}

// Supervisor overview: stat cards, orders-by-status donut, stock bars, recent orders.
export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('items').then((d) => setItems(rows(d))).catch((e) => setError(e.message));
    api('orders').then((d) => setOrders(rows(d))).catch((e) => setError(e.message));
  }, []);

  const totalStock = items.reduce((s, i) => s + Number(i.quantity), 0);
  const low = items.filter((i) => Number(i.quantity) <= LOW).length;

  // Count orders per status, then build a conic-gradient for the donut.
  const counts = { pending: 0, picking: 0, packed: 0, cancelled: 0 };
  orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
  let acc = 0;
  const stops = Object.keys(counts).filter((k) => counts[k] > 0).map((k) => {
    const start = acc; acc += (counts[k] / orders.length) * 100;
    return `${COLORS[k]} ${start}% ${acc}%`;
  });
  const donut = orders.length ? `conic-gradient(${stops.join(',')})` : '#e3e9ef';

  const top = [...items].sort((a, b) => b.quantity - a.quantity).slice(0, 8);
  const max = Math.max(1, ...top.map((i) => Number(i.quantity)));

  return (
    <>
      {error && <p className="error">{error}</p>}

      <div className="stats">
        <Stat icon={BoxIcon} tone="blue" label="Total items" value={items.length} sub="Products in inventory" />
        <Stat icon={ClipboardIcon} tone="indigo" label="Orders" value={orders.length} sub={`${counts.packed} packed · ${counts.picking} picking · ${counts.pending} pending`} />
        <Stat icon={TrendIcon} tone="teal" label="Total stock" value={totalStock} sub="Units on hand" />
        <Stat icon={AlertIcon} tone="amber" label="Low stock" value={low} sub={low ? `Items at or below ${LOW} units` : 'All stock levels healthy'} />
      </div>

      <div className="grid2">
        <div className="panel">
          <div className="phead"><h3>Orders by status</h3><span>{orders.length} total</span></div>
          <div className="donutwrap">
            <div className="donut" style={{ background: donut }}><span>{orders.length}<small>orders</small></span></div>
            <ul className="legend">
              {Object.keys(counts).map((k) => (
                <li key={k}><i style={{ background: COLORS[k] }} /><span>{k}</span><b>{counts[k]}</b></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="panel">
          <div className="phead"><h3>Stock by item</h3><span>Top {top.length}</span></div>
          {top.map((i) => (
            <div className={`bar ${Number(i.quantity) <= LOW ? 'low' : ''}`} key={i.id}>
              <span>{i.item_name}</span>
              <div><i style={{ width: `${(Number(i.quantity) / max) * 100}%` }} /></div>
              <b>{i.quantity}</b>
            </div>
          ))}
          {low > 0 && <p className="note"><i /> Amber bars are low stock (≤ {LOW} units)</p>}
        </div>
      </div>

      <div className="panel">
        <div className="phead"><h3>Recent orders</h3><span>Latest 5</span></div>
        <table>
          <thead><tr><th>Order</th><th>Picker</th><th>Created</th><th>Status</th></tr></thead>
          <tbody>
            {[...orders].reverse().slice(0, 5).map((o) => (
              <tr key={o.id}>
                <td><b>{o.order_number}</b></td>
                <td>{o.picker_name ?? 'Unassigned'}</td>
                <td className="muted">{o.created_at?.slice(0, 16)}</td>
                <td><span className={`badge ${o.status}`}>{o.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}