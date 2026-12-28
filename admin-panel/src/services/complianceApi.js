import api from './api';

export async function fetchComplianceDocs({ search = '', category = '', status = '' } = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (category) params.category = category;
  if (status) params.status = status;

  const { data } = await api.get('/compliance', { params });
  return data;
}

export async function createComplianceDoc(payload) {
  const { data } = await api.post('/compliance', payload);
  return data;
}

export async function updateComplianceDoc(id, payload) {
  const { data } = await api.put(`/compliance/${id}`, payload);
  return data;
}

export async function deleteComplianceDoc(id) {
  const { data } = await api.delete(`/compliance/${id}`);
  return data;
}

export async function loadComplianceChecklist() {
  const { data } = await api.post('/compliance/load-defaults');
  return data;
}
