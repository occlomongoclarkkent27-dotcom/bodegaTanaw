import { useEffect, useRef, useState } from 'react';
import { api, rows } from './api.js';
import { PlusIcon, TrashIcon, CheckIcon } from './icons.jsx';

// Suggests the next order number, e.g. BT-1003 -> BT-1004.
const nextNo = (list) => {
  const nums = list.map((o) => Number(String(o.order_number).replace(/\D/g, ''))).filter(Boolean);
  return `BT-${(nums.length ? Math.max(...nums) : 1000) + 1}`;
};
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');

// Supervisor: guided "new order" flow + list of existing orders.
export default function SupervisorOrders() {
  const [orders, setOrders] = useState([]);
  const [pickers, setPickers] = useState([]);
  const [items, setItems] = useState([]);

  // new-order form
  const [orderNo, setOrderNo] = useState('');
  const [pickerId, setPickerId] = useState(''); // '' = assign later
  const [draft, setDraft] = useState([]);       // [{ item_id, quantity }]
  const [itemId, setItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  // existing orders
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [lines, setLines] = useState([]);
  const [lineItem, setLineItem] = useState('');
  const [lineQty, setLineQty] = useState(1);

  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const listRef = useRef(null);      // used to scroll down to the orders list
  const [newId, setNewId] = useState(null); // highlights the order we just created

  const loadOrders = () => api('orders').then((d) => setOrders(rows(d))).catch((e) => setError(e.message));
  const loadLines = (id) => api('order_lines', { params: { order_id: id } }).then((d) => setLines(rows(d))).catch((e) => setError(e.message));

  useEffect(() => {
    loadOrders();
    api('users').then((d) => setPickers(rows(d).filter((u) => u.role === 'picker'))).catch((e) => setError(e.message));
    api('items').then((d) => setItems(rows(d))).catch((e) => setError(e.message));
  }, []);

  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 6000); return () => clearTimeout(t); }, [msg]);

  // Pre-fill the next order number whenever the form is empty.
  useEffect(() => { if (!orderNo) setOrderNo(nextNo(orders)); }, [orders]);

  const itemById = (id) => items.find((i) => String(i.id) === String(id));
  const pickerById = (id) => pickers.find((p) => String(p.id) === String(id));
  const workload = (pid) => orders.filter((o) => String(o.assigned_picker_id) === String(pid) && o.status !== 'packed' && o.status !== 'cancelled').length;

  function addToDraft() {
    const q = Number(qty);
    if (!itemId || q < 1) return;
    const exists = draft.find((l) => String(l.item_id) === String(itemId));
    setDraft(exists
      ? draft.map((l) => (l === exists ? { ...l, quantity: l.quantity + q } : l))
      : [...draft, { item_id: itemId, quantity: q }]);
    setItemId(''); setQty(1);
  }

  // One place that updates an order. It sends the full set of fields because some PHP
  // update endpoints require order_number and status together with the change.
  const updateOrder = (o, changes) => api('orders', {
    method: 'PUT', params: { id: o.id },
    body: { order_number: o.order_number, status: o.status, assigned_picker_id: o.assigned_picker_id, ...changes },
  });

  async function createOrder() {
    setError(''); setMsg(''); setBusy(true);
    const number = orderNo.trim();
    let created = null;
    let step = 'creating the order'; // tells us which step failed
    try {
      const body = { order_number: number };
      if (pickerId) body.assigned_picker_id = pickerId; // try to assign at creation
      await api('orders', { method: 'POST', body });

      step = 'loading the new order';
      created = rows(await api('orders')).find((o) => o.order_number === number);
      if (!created) throw new Error('The server accepted the order but it is not in the orders list.');

      step = 'adding the items';
      for (const l of draft) {
        await api('order_lines', { method: 'POST', body: { order_id: created.id, item_id: l.item_id, quantity: l.quantity } });
      }

      // Assigning a picker means the order is ready to pick, so it becomes 'picking' right away.
      if (pickerId) {
        step = 'assigning the picker and starting the order';
        await updateOrder(created, { assigned_picker_id: pickerId, status: 'picking' });
      }

      setMsg(`Order ${number} created${pickerId ? ` and assigned to ${pickerById(pickerId)?.name}` : ' (no picker assigned yet)'}.`);
      setNewId(created.id); setFilter('all');
      setOrderNo(''); setPickerId(''); setDraft([]);
      setTimeout(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
      setTimeout(() => setNewId(null), 5000);
    } catch (e) {
      setError(`Problem while ${step}: ${e.message}${created ? ` Order ${number} was already created. Fix it from the list below.` : ''}`);
    } finally { setBusy(false); loadOrders(); }
  }

  // Helper for the existing-orders list: run a call, show errors, refresh.
  async function run(fn, after) {
    setError(''); setMsg('');
    try { await fn(); await after(); } catch (e) { setError(e.message); }
  }
  // Assign: pending -> picking when a picker is chosen; picking -> pending if the picker is removed.
  const assign = (o, pid) => {
    const changes = { assigned_picker_id: pid || null };
    if (pid && o.status === 'pending') changes.status = 'picking';
    if (!pid && o.status === 'picking') changes.status = 'pending';
    return run(() => updateOrder(o, changes), loadOrders);
  };
  const startPicking = (o) => run(() => updateOrder(o, { status: 'picking' }), loadOrders);
  const del = (o) => confirm(`Delete order ${o.order_number}?`) && run(() => api('orders', { method: 'DELETE', params: { id: o.id } }), loadOrders);
  const toggle = (id) => { setOpenId(openId === id ? null : id); setLines([]); if (openId !== id) loadLines(id); };
  const addLine = (e) => { e.preventDefault(); run(() => api('order_lines', { method: 'POST', body: { order_id: openId, item_id: lineItem, quantity: lineQty } }), () => { setLineItem(''); setLineQty(1); return loadLines(openId); }); };
  const delLine = (id) => run(() => api('order_lines', { method: 'DELETE', params: { id } }), () => loadLines(openId));

  const canCreate = orderNo.trim() && draft.length > 0 && !busy;
  const shown = [...orders].reverse().filter((o) => filter === 'all' || o.status === filter);
  const tabs = ['all', 'pending', 'picking', 'packed'];

  return (
    <>
      {(error || msg) && (
        <div className={`toast ${error ? 'err' : 'ok'}`} role="status">
          {error ? <b className="bang">!</b> : <CheckIcon size={18} />}
          <span>{error || msg}</span>
          <button onClick={() => { setError(''); setMsg(''); }} aria-label="Dismiss">×</button>
        </div>
      )}

      <div className="panel wizard">
        <div className="phead"><h3>Create a new order</h3><span>3 quick steps</span></div>

        <div className="step">
          <span className="num">1</span>
          <div className="stepbody">
            <h4>Name the order</h4>
            <p>We suggested the next number. You can change it.</p>
            <input className="wide" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="e.g. BT-1004" />
          </div>
        </div>

        <div className="step">
          <span className="num">2</span>
          <div className="stepbody">
            <h4>Choose a picker</h4>
            <p>Who will collect this order? You can also assign later.</p>
            <div className="pickergrid">
              <button type="button" className={`pcard ${pickerId === '' ? 'sel' : ''}`} onClick={() => setPickerId('')}>
                <span className="pav later">?</span><span><b>Assign later</b><small>Pick someone afterwards</small></span>
              </button>
              {pickers.map((p) => (
                <button type="button" key={p.id} className={`pcard ${String(pickerId) === String(p.id) ? 'sel' : ''}`} onClick={() => setPickerId(p.id)}>
                  <span className="pav">{initials(p.name)}</span>
                  <span><b>{p.name}</b><small>{workload(p.id)} active {workload(p.id) === 1 ? 'order' : 'orders'}</small></span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="step">
          <span className="num">3</span>
          <div className="stepbody">
            <h4>Add items</h4>
            <p>Pick an item and how many to collect.</p>
            <div className="row">
              <select value={itemId} onChange={(e) => setItemId(e.target.value)}>
                <option value="">Select an item</option>
                {items.map((i) => <option key={i.id} value={i.id}>{i.item_name} (stock {i.quantity})</option>)}
              </select>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} style={{ width: 90 }} aria-label="Quantity" />
              <button type="button" onClick={addToDraft} disabled={!itemId}><PlusIcon size={16} /> Add item</button>
            </div>
            {draft.length === 0 ? <p className="hint">No items added yet.</p> : (
              <ul className="draftlist">
                {draft.map((l) => {
                  const it = itemById(l.item_id);
                  const short = it && l.quantity > Number(it.quantity);
                  return (
                    <li key={l.item_id}>
                      <span><b>{it?.item_name}</b> × {l.quantity}{short && <em className="warnnote"> Only {it.quantity} in stock. It can't be packed until restocked.</em>}</span>
                      <button type="button" className="danger small" onClick={() => setDraft(draft.filter((x) => x !== l))}><TrashIcon size={14} /></button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="summary">
          <div>
            <b>{orderNo || 'No number'}</b>
            <span>{pickerId ? pickerById(pickerId)?.name : 'No picker yet'} · {draft.length} {draft.length === 1 ? 'item' : 'items'}</span>
          </div>
          <button onClick={createOrder} disabled={!canCreate}>{busy ? 'Creating…' : 'Create order'}</button>
        </div>
        <p className="hint">Assigning a picker moves the order to Picking. Stock is not changed now; it is deducted only when the picker marks the order as packed.</p>
      </div>

      <div className="panel" ref={listRef}>
        <div className="phead"><h3>All orders</h3><span>{orders.length} total</span></div>
        <div className="tabs">
          {tabs.map((t) => (
            <button key={t} className={filter === t ? 'on' : ''} onClick={() => setFilter(t)}>
              {t}<i>{t === 'all' ? orders.length : orders.filter((o) => o.status === t).length}</i>
            </button>
          ))}
        </div>

        {shown.length === 0 && <p className="muted">No orders here yet.</p>}
        <div className="olist">
          {shown.map((o) => {
            const locked = o.status === 'packed';
            return (
              <div className={`orow ${newId === o.id ? 'fresh' : ''}`} key={o.id}>
                <div className="otop">
                  <div><b>{o.order_number}</b><span className={`badge ${o.status}`}>{o.status}</span></div>
                  <label className="assign">Picker
                    <select value={o.assigned_picker_id ?? ''} disabled={locked} onChange={(e) => assign(o, e.target.value)}>
                      <option value="">Unassigned</option>
                      {pickers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </label>
                  <div className="actions">
                    {o.status === 'pending' && o.assigned_picker_id && <button className="small" onClick={() => startPicking(o)}>Start picking</button>}
                    <button className="ghost small" onClick={() => toggle(o.id)}>{openId === o.id ? 'Hide items' : 'View items'}</button>
                    <button className="danger small" onClick={() => del(o)}>Delete</button>
                  </div>
                </div>
                {openId === o.id && (
                  <div className="obody">
                    {lines.length === 0 && <p className="hint">No items on this order yet.</p>}
                    <ul className="draftlist">
                      {lines.map((l) => (
                        <li key={l.id}><span><b>{l.item_name ?? `Item #${l.item_id}`}</b> × {l.quantity}</span>
                          {!locked && <button className="danger small" onClick={() => delLine(l.id)}><TrashIcon size={14} /></button>}
                        </li>
                      ))}
                    </ul>
                    {!locked && (
                      <form onSubmit={addLine} className="row">
                        <select required value={lineItem} onChange={(e) => setLineItem(e.target.value)}>
                          <option value="">Add another item</option>
                          {items.map((i) => <option key={i.id} value={i.id}>{i.item_name} (stock {i.quantity})</option>)}
                        </select>
                        <input type="number" min="1" required value={lineQty} onChange={(e) => setLineQty(e.target.value)} style={{ width: 90 }} aria-label="Quantity" />
                        <button>Add</button>
                      </form>
                    )}
                    {locked && <p className="hint">Packed orders can't be changed.</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}