const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function apiList(status) {
  const url = new URL(baseURL + '/tasks');
  if (status) url.searchParams.set('status', status);
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
  if (!r.ok) throw new Error('Failed to fetch tasks');
  return r.json();
}

export async function apiCreate(payload) {
  const r = await fetch(baseURL + '/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error('Failed to create task');
  return r.json();
}

export async function apiUpdate(id, payload) {
  const r = await fetch(baseURL + '/tasks/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error('Failed to update task');
  return r.json();
}

export async function apiDelete(id) {
  const r = await fetch(baseURL + '/tasks/' + id, { method: 'DELETE' });
  if (!r.ok) throw new Error('Failed to delete task');
}
