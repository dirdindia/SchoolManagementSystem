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
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || fallbackMsg);
  }
  return data;
}

export async function fetchComplianceDocs({ search = '', category = '', status = '' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (category) params.set('category', category);
  if (status) params.set('status', status);

  const query = params.toString();
  const res = await fetch(`${API_BASE}/compliance${query ? `?${query}` : ''}`, {
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to load compliance records');
}

export async function createComplianceDoc(payload) {
  const res = await fetch(`${API_BASE}/compliance`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to add compliance document');
}

export async function updateComplianceDoc(id, payload) {
  const res = await fetch(`${API_BASE}/compliance/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to update compliance document');
}

export async function deleteComplianceDoc(id) {
  const res = await fetch(`${API_BASE}/compliance/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to delete compliance document');
}

export async function loadComplianceChecklist() {
  const res = await fetch(`${API_BASE}/compliance/load-defaults`, {
    method: 'POST',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to load compliance checklist');
}
