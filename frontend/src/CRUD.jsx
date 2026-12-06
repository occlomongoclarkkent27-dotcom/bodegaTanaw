import { useEffect, useState } from 'react';
import { api, rows } from './api.js';

// Reusable Add / Edit / Delete table. Used for Items and Bins (Supervisor only).
// fields: [{ key, label, type?, options? }]   options = [{value,label}] makes a dropdown.
export default function Crud({ title, file, fields, show }) {
  const empty = Object.fromEntries(fields.map((f) => [f.key, '']));
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api(file).then((d) => setList(rows(d))).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [file]);

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api(file, { method: 'PUT', params: { id: editId }, body: form });
      else await api(file, { method: 'POST', body: form });
      setForm(empty); setEditId(null); load();
    } catch (err) { setError(err.message); } // show the real PHP message
  }

  async function remove(id) {
    if (!confirm('Delete this record?')) return;
    setError('');
    try { await api(file, { method: 'DELETE', params: { id } }); load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <section>
      <h2>{title}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={save} className="row">
        {fields.map((f) =>
          f.options ? (
            <select key={f.key} required={!f.optional} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
              <option value="">{f.label}</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ) : (
            <input key={f.key} placeholder={f.label} type={f.type || 'text'} min="0" required={!f.optional}
              value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
          )
        )}
        <button>{editId ? 'Update' : 'Add'}</button>
        {editId && <button type="button" className="ghost" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
      </form>
      <table>
        <thead><tr><th>ID</th><th>Details</th><th></th></tr></thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{show(r)}</td>
              <td className="actions">
                <button className="ghost" onClick={() => { setEditId(r.id); setForm(Object.fromEntries(fields.map((f) => [f.key, r[f.key] ?? '']))); }}>Edit</button>
                <button className="danger" onClick={() => remove(r.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}