import { getStoredAuth } from './authApi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function authHeaders() {
  const auth = getStoredAuth();
  return {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {})
  };
}

async function handleResponse(res, fallbackMsg) {
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || fallbackMsg);
  }
  return payload;
}

export async function fetchCirculars({ status = 'All', category = 'All', search = '' } = {}) {
  const params = new URLSearchParams();
  if (status !== 'All') params.set('status', status);
  if (category !== 'All') params.set('category', category);
  if (search.trim()) params.set('search', search.trim());

  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`${API_BASE}/circulars${query}`, {
    headers: authHeaders(),
    cache: 'no-store'
  });
  return handleResponse(res, 'Unable to load circulars.');
}

export async function createCircular(data) {
  const res = await fetch(`${API_BASE}/circulars`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to publish circular.');
}

export async function updateCircular(id, data) {
  const res = await fetch(`${API_BASE}/circulars/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to update circular.');
}

export async function deleteCircular(id) {
  const res = await fetch(`${API_BASE}/circulars/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Unable to delete circular.');
}
