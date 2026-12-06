import { useEffect, useState } from 'react';
import { api, rows } from './api.js';
import { PlusIcon, PinIcon, EditIcon, TrashIcon } from './icons.jsx';

const cmp = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
const empty = { aisle: '', rack: '', level: '' };

// Supervisor: bin locations as tiles grouped by aisle, showing the items stored in each bin.
export default function BinsPage() {
  const [bins, setBins] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    api('bins').then((d) => setBins(rows(d))).catch((e) => setError(e.message));
    api('items').then((d) => setItems(rows(d))).catch((e) => setError(e.message));
  };
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api('bins', { method: 'PUT', params: { id: editId }, body: form });
      else await api('bins', { method: 'POST', body: form });
      setForm(empty); setEditId(null); setOpen(false); load();
    } catch (err) { setError(err.message); }
  }

  async function remove(b) {
    if (!confirm(`Delete bin ${b.aisle}-${b.rack}-${b.level}?`)) return;
    setError('');
    try { await api('bins', { method: 'DELETE', params: { id: b.id } }); load(); }
    catch (err) { setError(err.message); } // PHP refuses if items are still stored here
  }

  // Group bins by aisle, sorted naturally.
  const sorted = [...bins].sort((a, b) => cmp(a.aisle, b.aisle) || cmp(a.rack, b.rack) || cmp(a.level, b.level));
  const aisles = [...new Set(sorted.map((b) => b.aisle))];

  return (
    <>
      {error && <p className="error">{error}</p>}
      <div className="toolbar">
        <span className="muted">{bins.length} bin locations in {aisles.length} aisles</span>
        <button className="addbtn" onClick={() => { setEditId(null); setForm(empty); setOpen(!open); }}><PlusIcon size={16} /> {open && !editId ? 'Close' : 'Add bin'}</button>
      </div>

      {open && (
        <form className="panel formpanel" onSubmit={save}>
          <div className="phead"><h3>{editId ? 'Edit bin' : 'New bin'}</h3></div>
          <div className="formgrid three">
            <label>Aisle<input required value={form.aisle} onChange={(e) => setForm({ ...form, aisle: e.target.value })} /></label>
            <label>Rack<input required value={form.rack} onChange={(e) => setForm({ ...form, rack: e.target.value })} /></label>
            <label>Level<input required value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} /></label>
          </div>
          <div className="row"><button>{editId ? 'Save changes' : 'Add bin'}</button><button type="button" className="ghost" onClick={() => { setOpen(false); setEditId(null); setForm(empty); }}>Cancel</button></div>
        </form>
      )}

      {aisles.map((a) => (
        <div key={a} className="aislegroup">
          <h3 className="aislehead"><span>Aisle {a}</span></h3>
          <div className="igrid">
            {sorted.filter((b) => b.aisle === a).map((b) => {
              const stored = items.filter((i) => String(i.bin_id) === String(b.id));
              return (
                <article className="icard bin" key={b.id}>
                  <div className="ihead">
                    <span className="ibox pin"><PinIcon size={20} /></span>
                    <div><h4>{b.aisle}-{b.rack}-{b.level}</h4><p>Rack {b.rack} · Level {b.level}</p></div>
                  </div>
                  <div className="stored">
                    <small>Stored items</small>
                    {stored.length === 0 && <span className="muted">Empty bin</span>}
                    {stored.map((i) => <div className="srow" key={i.id}><span>{i.item_name}</span><b>{i.quantity}</b></div>)}
                  </div>
                  <div className="iactions">
                    <button className="ghost small" onClick={() => { setEditId(b.id); setForm({ aisle: b.aisle, rack: b.rack, level: b.level }); setOpen(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><EditIcon size={14} /> Edit</button>
                    <button className="danger small" onClick={() => remove(b)}><TrashIcon size={14} /> Delete</button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}