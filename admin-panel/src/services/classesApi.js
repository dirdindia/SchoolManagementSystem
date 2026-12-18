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

export async function fetchAcademicOverview() {
  const res = await fetch(`${API_BASE}/classes`, { cache: 'no-store' });
  const payload = await handleResponse(res, 'Unable to load classes data.');
  return payload.data;
}

export async function createSchoolClass(data) {
  const res = await fetch(`${API_BASE}/classes`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to create class.');
}

export async function updateSchoolClass(id, data) {
  const res = await fetch(`${API_BASE}/classes/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to update class.');
}

export async function deleteSchoolClass(id) {
  const res = await fetch(`${API_BASE}/classes/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Unable to delete class.');
}

export async function createSubject(data) {
  const res = await fetch(`${API_BASE}/classes/subjects`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to add subject.');
}

export async function updateSubject(id, data) {
  const res = await fetch(`${API_BASE}/classes/subjects/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to update subject.');
}

export async function deleteSubject(id) {
  const res = await fetch(`${API_BASE}/classes/subjects/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Unable to delete subject.');
}

export async function updateAcademicMeta(data) {
  const res = await fetch(`${API_BASE}/classes/meta`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res, 'Unable to save houses & schedule settings.');
}
