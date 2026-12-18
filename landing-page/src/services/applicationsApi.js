const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function submitCareerApplication(formData) {
  const res = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Unable to submit application.');
  }
  return payload;
}

export async function trackCareerApplication({ applicationId, email }) {
  const res = await fetch(`${API_BASE}/applications/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ applicationId, email })
  });
  const payload = await res.json();
  if (!res.ok || !payload.success) {
    const firstErr = payload?.errors?.[0]?.message;
    throw new Error(firstErr || payload?.message || 'Application not found.');
  }
  return payload.data;
}
