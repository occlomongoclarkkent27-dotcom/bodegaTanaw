import { useEffect, useMemo, useState } from 'react';
import { api, rows } from './api.js';
import ProductArt from './ProductArt.jsx';
import { BoxIcon, PlusIcon, SearchIcon, GridIcon, ListIcon, PinIcon, EditIcon, TrashIcon } from './icons.jsx';

const LOW = 10; // same low-stock threshold as the dashboard
const cmp = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
const loc = (r) => `${r.aisle}-${r.rack}-${r.level}`;
const stockStatus = (q) => (q <= 0 ? ['out', 'Out of stock'] : q <= LOW ? ['low', 'Low stock'] : ['ok', 'In stock']);
const GRADS = [
  'linear-gradient(135deg,#3a7ea3,#1d4a62)', 'linear-gradient(135deg,#4a8fb0,#24536b)',
  'linear-gradient(135deg,#2f6f8f,#12303f)', 'linear-gradient(135deg,#5b9bbb,#2a5f7c)',
];
const LOW_G = 'linear-gradient(135deg,#d39b1a,#8a5a00)';
const OUT_G = 'linear-gradient(135deg,#c2493c,#7a1b13)';
const empty = { item_name: '', description: '', quantity: '', bin_id: '' };

// Supervisor: items shown as cards (or a table), each with separate Stock and Bin boxes.
export default function ItemsPage() {
  const [items, setItems] = useState([]);
  const [bins, setBins] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('cards');
  const [q, setQ] = useState('');
  const [chip, setChip] = useState('all'); // all | ok | low | out
  const [error, setError] = useState('');

  const load = () => api('items').then((d) => setItems(rows(d))).catch((e) => setError(e.message));
  useEffect(() => {
    load();
    api('bins').then((d) => setBins(rows(d))).catch((e) => setError(e.message));
  }, []);

  // Filter by search text, then sort by bin location (same order a picker walks).
  const shown = useMemo(
    () => items
      .filter((i) => `${i.item_name} ${i.description ?? ''} ${loc(i)}`.toLowerCase().includes(q.toLowerCase()))
      .filter((i) => chip === 'all' || stockStatus(Number(i.quantity))[0] === chip)
      .sort((a, b) => cmp(a.aisle, b.aisle) || cmp(a.rack, b.rack) || cmp(a.level, b.level)),
    [items, q, chip]
  );

  function startAdd() { setEditId(null); setForm(empty); setOpen(!open); }
  function startEdit(r) {
    setEditId(r.id);
    setForm({ item_name: r.item_name, description: r.description ?? '', quantity: r.quantity, bin_id: r.bin_id });
    setOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api('items', { method: 'PUT', params: { id: editId }, body: form });
      else await api('items', { method: 'POST', body: form });
      setForm(empty); setEditId(null); setOpen(false); load();
    } catch (err) { setError(err.message); } // real PHP message
  }

  async function remove(r) {
    if (!confirm(`Delete "${r.item_name}"?`)) return;
    setError('');
    try { await api('items', { method: 'DELETE', params: { id: r.id } }); load(); }
    catch (err) { setError(err.message); }
  }

  const Actions = ({ r }) => (
    <div className="iactions">
      <button className="ghost small" onClick={() => startEdit(r)}><EditIcon size={14} /> Edit</button>
      <button className="danger small" onClick={() => remove(r)}><TrashIcon size={14} /> Delete</button>
    </div>
  );

  return (
    <>
      {error && <p className="error">{error}</p>}

      <div className="toolbar">
        <label className="search"><SearchIcon size={16} /><input placeholder="Search items or bin location" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="seg">
          <button className={view === 'cards' ? 'on' : ''} onClick={() => setView('cards')}><GridIcon size={15} /> Cards</button>
          <button className={view === 'table' ? 'on' : ''} onClick={() => setView('table')}><ListIcon size={15} /> Table</button>
        </div>
        <button className="addbtn" onClick={startAdd}><PlusIcon size={16} /> {open && !editId ? 'Close' : 'Add item'}</button>
      </div>

      <div className="chips">
        {[['all', 'All'], ['ok', 'In stock'], ['low', 'Low stock'], ['out', 'Out of stock']].map(([k, label]) => (
          <button key={k} className={chip === k ? 'on' : ''} onClick={() => setChip(k)}>
            {label}<i>{k === 'all' ? items.length : items.filter((i) => stockStatus(Number(i.quantity))[0] === k).length}</i>
          </button>
        ))}
      </div>

      {open && (
        <form className="panel formpanel" onSubmit={save}>
          <div className="phead"><h3>{editId ? 'Edit item' : 'New item'}</h3></div>
          <div className="formgrid">
            <label>Item name<input required value={form.item_name} onChange={(e) => setForm({ ...form, item_name: e.target.value })} /></label>
            <label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <label>Quantity<input required type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
            <label>Bin location
              <select required value={form.bin_id} onChange={(e) => setForm({ ...form, bin_id: e.target.value })}>
                <option value="">Select bin</option>
                {bins.map((b) => <option key={b.id} value={b.id}>{loc(b)}</option>)}
              </select>
            </label>
          </div>
          <div className="row"><button>{editId ? 'Save changes' : 'Add item'}</button><button type="button" className="ghost" onClick={() => { setOpen(false); setEditId(null); setForm(empty); }}>Cancel</button></div>
        </form>
      )}

      {view === 'cards' ? (
        <div className="tgrid">
          {shown.map((r) => {
            const qty = Number(r.quantity);
            const [tone, label] = stockStatus(qty);
            const g = tone === 'low' ? LOW_G : tone === 'out' ? OUT_G : GRADS[Number(r.id) % GRADS.length];
            return (
              <div className="tcard" key={r.id}>
                <div className="tvis" style={{ background: g }}>
                  {r.image_url
                    ? <img className="tphoto" src={r.image_url} alt={r.item_name} />
                    : <ProductArt name={r.item_name} size={130} className="tart" />}
                  <span className="tpill">{label}</span>
                  <div className="tglass">
                    <b>{r.item_name}</b>
                    <div className="tmeta">
                      <span><PinIcon size={13} /> {loc(r)}</span>
                      <span>Stock <b>{qty}</b></span>
                    </div>
                  </div>
                </div>
                <p className="tdesc">{r.description || 'No description'} · Aisle {r.aisle}, Rack {r.rack}, Level {r.level}</p>
                <Actions r={r} />
              </div>
            );
          })}
          {shown.length === 0 && <p className="muted">No items found.</p>}
        </div>
      ) : (
        <div className="panel">
          <table>
            <thead><tr><th>Item</th><th>Bin</th><th>Stock</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {shown.map((r) => {
                const [tone, label] = stockStatus(Number(r.quantity));
                return (
                  <tr key={r.id}>
                    <td><div className="tcell"><span className="thumb"><ProductArt name={r.item_name} size={34} /></span><div><b>{r.item_name}</b><div className="muted">{r.description}</div></div></div></td>
                    <td><span className="chip">{loc(r)}</span></td>
                    <td><b>{r.quantity}</b></td>
                    <td><span className={`pill ${tone}`}>{label}</span></td>
                    <td><Actions r={r} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}