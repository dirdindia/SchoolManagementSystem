const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function fetchActivePublicOpenings() {
  const res = await fetch(`${API_BASE}/openings/public`, {
    cache: 'no-store'
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.message || 'Unable to load active career openings.');
  }
  return payload.data;
}
