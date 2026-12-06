// ALL assumptions about your PHP API live in this file. Adjust to match api/*.php.
// Dev: '/api' is proxied by vite.config.js. Staging: set VITE_API_BASE if the API is elsewhere.
const BASE = import.meta.env.VITE_API_BASE || '/api';

// One fetch wrapper: sends the session cookie, sends JSON, and turns PHP errors into thrown Errors.
export async function api(file, { method = 'GET', params = {}, body } = {}) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}/${file}.php${qs ? '?' + qs : ''}`, {
    method,
    credentials: 'include',
    cache: 'no-store', // always ask the server, never reuse an old list
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty or non-JSON body */ }
  if (!res.ok) {
    const err = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    err.detail = `${method} ${file}.php${qs ? '?' + qs : ''} -> HTTP ${res.status}`; // shown when debugging
    throw err;
  }
  return data;
}

// PHP might return [..] or {data:[..]}. This accepts both.
export const rows = (d) => (Array.isArray(d) ? d : d?.data ?? []);

// Assumed auth endpoints: POST auth.php?action=login | GET auth.php?action=me | POST auth.php?action=logout
export const login = (username, password) =>
  api('auth', { method: 'POST', params: { action: 'login' }, body: { username, password } });
export const me = () => api('auth', { params: { action: 'me' } });
export const logout = () => api('auth', { method: 'POST', params: { action: 'logout' } });

// Picker actions live in api/order_actions.php (PHP checks role, assignment, status and stock).
export const startOrder = (id) => api('order_actions', { method: 'POST', params: { action: 'start', id } });
export const packOrder = (id) => api('order_actions', { method: 'POST', params: { action: 'pack', id } });