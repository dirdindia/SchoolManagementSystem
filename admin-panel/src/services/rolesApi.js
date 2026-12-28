import api from './api';

export async function fetchRolePermissions() {
  const { data } = await api.get('/roles');
  return data;
}

export async function saveRolePermission(payload) {
  const { data } = await api.post('/roles', payload);
  return data;
}

export async function updateRolePermission(id, payload) {
  const { data } = await api.put(`/roles/${id}`, payload);
  return data;
}

export async function deleteRolePermission(id) {
  const { data } = await api.delete(`/roles/${id}`);
  return data;
}

export async function loadStandardRolesPreset() {
  const { data } = await api.post('/roles/load-defaults');
  return data;
}
