import api from './api';

export async function fetchStaffList({ page = 1, limit = 8, search = '', category = 'All', role = 'All' } = {}) {
  const params = { page, limit };
  if (search.trim()) params.search = search.trim();
  if (category && category !== 'All') params.category = category;
  if (role && role !== 'All') params.role = role;

  const { data } = await api.get('/staff', { params });
  return data;
}

export async function createStaffAccount(payload) {
  const { data } = await api.post('/staff', payload);
  return data;
}

export async function updateStaffAccount(id, updates) {
  const { data } = await api.put(`/staff/${id}`, updates);
  return data;
}

export async function resetStaffAccountPassword(id, password) {
  const { data } = await api.patch(`/staff/${id}/reset-password`, { password });
  return data;
}

export async function fetchMyStaffProfile() {
  const { data } = await api.get('/staff/me/profile');
  return data.data;
}

export async function saveMyStaffProfile(payload) {
  const { data } = await api.put('/staff/me/profile', payload);
  return data;
}
