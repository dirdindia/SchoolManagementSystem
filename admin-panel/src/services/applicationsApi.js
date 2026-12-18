import { getStoredAuth } from './authApi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function authHeaders() {
  const auth = getStoredAuth();
  return {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {})
  };
}

export async function fetchApplications(status = 'All') {
  const query = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`${API_BASE}/applications${query}`, {
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to fetch candidate applications.');
  }
  return payload;
}

export async function updateApplicationStage(id, body) {
  const res = await fetch(`${API_BASE}/applications/${id}/stage`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(body)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Unable to update application stage.');
  }
  return payload;
}

export async function approveApplicationAndIssueLogin(id, body) {
  const res = await fetch(`${API_BASE}/applications/${id}/approve`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Unable to approve application.');
  }
  return payload;
}
