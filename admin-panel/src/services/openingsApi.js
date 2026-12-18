import { getStoredAuth } from './authApi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function authHeaders() {
  const auth = getStoredAuth();
  return {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {})
  };
}

export async function fetchAllOpenings() {
  const res = await fetch(`${API_BASE}/openings`, {
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to load job openings.');
  }
  return payload.data;
}

export async function saveRoleOpening(role, updates) {
  const res = await fetch(`${API_BASE}/openings/${role}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(updates)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Unable to update job opening.');
  }
  return payload;
}
