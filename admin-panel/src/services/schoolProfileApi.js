import { getStoredAuth } from './authApi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function authHeaders() {
  const auth = getStoredAuth();
  return {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {})
  };
}

export async function fetchSchoolProfile() {
  const res = await fetch(`${API_BASE}/school-profile`, {
    cache: 'no-store'
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to load school profile.');
  }
  return payload.data;
}

export async function saveSchoolProfile(profileData) {
  const { _id, singletonKey, createdAt, updatedAt, updatedBy, ...cleanPayload } = profileData;
  const res = await fetch(`${API_BASE}/school-profile`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(cleanPayload)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Unable to save school profile.');
  }
  return payload;
}

export async function resetSchoolProfileToDefault() {
  const res = await fetch(`${API_BASE}/school-profile/reset`, {
    method: 'POST',
    headers: authHeaders()
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to reset school profile.');
  }
  return payload;
}
