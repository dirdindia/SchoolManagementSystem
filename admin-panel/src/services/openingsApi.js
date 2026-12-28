import api from './api';

export async function fetchAllOpenings() {
  const { data } = await api.get('/openings');
  return data.data;
}

export async function saveRoleOpening(role, updates) {
  const { data } = await api.put(`/openings/${role}`, updates);
  return data;
}
