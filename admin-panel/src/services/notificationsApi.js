import { getStoredAuth } from './authApi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function authHeaders() {
  const auth = getStoredAuth();
  return {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {})
  };
}

export async function fetchNotifications() {
  const res = await fetch(`${API_BASE}/notifications`, {
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to load notifications.');
  }
  return payload;
}

export async function markNotificationRead(id) {
  const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
    method: 'PATCH',
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to mark notification as read.');
  }
  return payload.data;
}

export async function markAllNotificationsRead() {
  const res = await fetch(`${API_BASE}/notifications/read-all`, {
    method: 'PATCH',
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to mark all read.');
  }
  return payload;
}
