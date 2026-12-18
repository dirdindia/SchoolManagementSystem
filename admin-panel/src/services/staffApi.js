import { getStoredAuth } from './authApi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function authHeaders() {
  const auth = getStoredAuth();
  return {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {})
  };
}

export async function fetchStaffList({ page = 1, limit = 8, search = '', category = 'All', role = 'All' } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit)
  });
  if (search.trim()) params.set('search', search.trim());
  if (category && category !== 'All') params.set('category', category);
  if (role && role !== 'All') params.set('role', role);

  const res = await fetch(`${API_BASE}/staff?${params.toString()}`, {
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Failed to load staff directory.');
  }
  return payload;
}

export async function createStaffAccount(data) {
  const res = await fetch(`${API_BASE}/staff`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Failed to hire staff.');
  }
  return payload;
}

export async function updateStaffAccount(id, updates) {
  const res = await fetch(`${API_BASE}/staff/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(updates)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Failed to update staff.');
  }
  return payload;
}

export async function resetStaffAccountPassword(id, password) {
  const res = await fetch(`${API_BASE}/staff/${id}/reset-password`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify({ password })
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Failed to reset password.');
  }
  return payload;
}

export async function fetchMyStaffProfile() {
  const res = await fetch(`${API_BASE}/staff/me/profile`, {
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Failed to load your profile.');
  }
  return payload.data;
}

export async function saveMyStaffProfile(data) {
  const res = await fetch(`${API_BASE}/staff/me/profile`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Failed to update your profile.');
  }
  return payload;
}
