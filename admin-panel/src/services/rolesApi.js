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

export async function fetchRolePermissions() {
  const res = await fetch(`${API_BASE}/roles`, {
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to fetch role permissions');
}

export async function saveRolePermission(payload) {
  const res = await fetch(`${API_BASE}/roles`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to save role policy');
}

export async function updateRolePermission(id, payload) {
  const res = await fetch(`${API_BASE}/roles/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to update role policy');
}

export async function deleteRolePermission(id) {
  const res = await fetch(`${API_BASE}/roles/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to delete role policy');
}

export async function loadStandardRolesPreset() {
  const res = await fetch(`${API_BASE}/roles/load-defaults`, {
    method: 'POST',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to load standard role policies');
}
