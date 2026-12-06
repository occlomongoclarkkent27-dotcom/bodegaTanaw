import { useEffect, useState } from 'react';
import { api, rows, startOrder, packOrder } from './api.js';
import ProductArt from './ProductArt.jsx';

// Natural compare so "2" < "10" even if the Supervisor didn't zero-pad.
const cmp = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
const byBin = (a, b) => cmp(a.aisle, b.aisle) || cmp(a.rack, b.rack) || cmp(a.level, b.level);

// Picker: only assigned orders (PHP filters them), sorted pick list, picked checkboxes, pack button.
export default function PickerOrders() {
  const [orders, setOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [picked, setPicked] = useState({}); // client-side only, resets on refresh
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const loadOrders = () => api('orders').then((d) => { const l = rows(d); setOrders(l); return l; }).catch((e) => setError(e.message));
  useEffect(() => { loadOrders(); }, []);

  // Order info comes from the list; lines come from order_lines.php.
  async function open(o) {
    setError(''); setMsg(''); setPicked({});
    try {
      const d = await api('order_lines', { params: { order_id: o.id } });
      setOrder({ ...o, lines: rows(d) });
    } catch (e) { setError(e.message); }
  }

  // Mark as picked: pending -> picking. The Supervisor then sees "Picking".
  async function start() {
    setError(''); setMsg('');
    try {
      await startOrder(order.id);
      setOrder({ ...order, status: 'picking' }); // keep the ticked lines, just update the status
      loadOrders();
      setMsg('Marked as picked. The Supervisor now sees this order as Picking.');
    } catch (e) { setError(e.detail ? `${e.message}  [${e.detail}]` : e.message); loadOrders(); }
  }

  async function pack() {
    setError(''); setMsg('');
    try {
      // If the picker goes straight to "Mark as packed", mark it as picked first.
      if (order.status === 'pending') await startOrder(order.id);
      await packOrder(order.id); // PHP decides: role, assignment, status, stock
      const list = await loadOrders();
      await open(list?.find((x) => x.id === order.id) ?? { ...order, status: 'packed' });
      setMsg('Order packed. Stock has been deducted.'); // after open(), which clears messages
    } catch (e) { setError(e.detail ? `${e.message}  [${e.detail}]` : e.message); loadOrders(); } // PHP message + the exact request that was sent
  }

  const lines = [...(order?.lines ?? [])].sort(byBin);
  const allPicked = lines.length > 0 && lines.every((l) => picked[l.id]);

  return (
    <div className="panel">
      <h3>My Orders</h3>
      {error && <p className="error">{error}</p>}
      {msg && <p className="ok">{msg}</p>}
      <div className="cards">
        {orders.map((o) => (
          <button key={o.id} className={`card ${order?.id === o.id ? 'active' : ''}`} onClick={() => open(o)}>
            <b>{o.order_number}</b><span className={`badge ${o.status}`}>{o.status}</span>
          </button>
        ))}
        {orders.length === 0 && <p>No orders assigned to you.</p>}
      </div>

      {order && (
        <div className="picklist">
          <h3>Pick list: {order.order_number} <span className={`badge ${order.status}`}>{order.status}</span></h3>
          <table>
            <thead><tr><th>✓</th><th>Location</th><th>Item</th><th>Qty</th><th>In stock</th></tr></thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.id} className={picked[l.id] ? 'done' : ''}>
                  <td><input type="checkbox" checked={!!picked[l.id]} onChange={(e) => setPicked({ ...picked, [l.id]: e.target.checked })} /></td>
                  <td><b>{l.aisle}-{l.rack}-{l.level}</b></td>
                  <td><div className="tcell"><span className="thumb"><ProductArt name={l.item_name} size={34} /></span>{l.item_name}</div></td>
                  <td>{l.quantity}</td>
                  <td className={Number(l.available_stock) < Number(l.quantity) ? 'error' : ''}>{l.available_stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pickbtns">
            <button className="ghost" disabled={order.status !== 'pending'} onClick={start}>
              {order.status === 'pending' ? 'Mark as picked' : 'Marked as picked'}
            </button>
            <button disabled={!allPicked || order.status === 'packed'} onClick={pack}>
              {order.status === 'packed' ? 'Already packed' : 'Mark as packed'}
            </button>
          </div>
          {order.status !== 'packed' && !allPicked && <p className="hint">Tick every line to enable Mark as packed.</p>}
        </div>
      )}
    </div>
  );
}