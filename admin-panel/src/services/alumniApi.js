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

export async function fetchAlumni({ search = '', batchYear = '', mentorOnly = false } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (batchYear) params.set('batchYear', batchYear);
  if (mentorOnly) params.set('mentorOnly', 'true');

  const query = params.toString();
  const res = await fetch(`${API_BASE}/alumni${query ? `?${query}` : ''}`, {
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to fetch alumni records');
}

export async function createAlumni(payload) {
  const res = await fetch(`${API_BASE}/alumni`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to add alumni record');
}

export async function updateAlumni(id, payload) {
  const res = await fetch(`${API_BASE}/alumni/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to update alumni record');
}

export async function deleteAlumni(id) {
  const res = await fetch(`${API_BASE}/alumni/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to delete alumni record');
}
