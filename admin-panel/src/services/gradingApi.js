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

export async function fetchGradingScales() {
  const res = await fetch(`${API_BASE}/grading`, {
    headers: authHeaders(),
    cache: 'no-store'
  });
  const payload = await handleResponse(res, 'Unable to load grading scale.');
  return payload.data?.scales || [];
}

export async function loadDefaultCbsePreset() {
  const res = await fetch(`${API_BASE}/grading/load-defaults`, {
    method: 'POST',
    headers: authHeaders()
  });
  return handleResponse(res, 'Unable to load default CBSE preset.');
}

export async function createGradeRule(data) {
  const res = await fetch(`${API_BASE}/grading/scales`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to add grade rule.');
}

export async function updateGradeRule(id, data) {
  const res = await fetch(`${API_BASE}/grading/scales/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to update grade rule.');
}

export async function deleteGradeRule(id) {
  const res = await fetch(`${API_BASE}/grading/scales/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Unable to delete grade rule.');
}
