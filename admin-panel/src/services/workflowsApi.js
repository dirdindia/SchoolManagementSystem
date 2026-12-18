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

export async function fetchWorkflowSettings() {
  const res = await fetch(`${API_BASE}/workflows`, { headers: authHeaders() });
  return handleResponse(res, 'Failed to fetch workflow settings');
}

export async function loadWorkflowDefaults() {
  const res = await fetch(`${API_BASE}/workflows/load-defaults`, {
    method: 'POST',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to load workflow defaults');
}

export async function createApprovalRule(payload) {
  const res = await fetch(`${API_BASE}/workflows/rules`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to create approval rule');
}

export async function updateApprovalRule(id, payload) {
  const res = await fetch(`${API_BASE}/workflows/rules/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to update approval rule');
}

export async function deleteApprovalRule(id) {
  const res = await fetch(`${API_BASE}/workflows/rules/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to delete approval rule');
}

export async function saveIntegrationConfig(payload) {
  const res = await fetch(`${API_BASE}/workflows/integrations`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to save integration');
}

export async function updateIntegrationConfig(id, payload) {
  const res = await fetch(`${API_BASE}/workflows/integrations/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  });
  return handleResponse(res, 'Failed to update integration');
}

export async function deleteIntegrationConfig(id) {
  const res = await fetch(`${API_BASE}/workflows/integrations/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  return handleResponse(res, 'Failed to delete integration');
}
