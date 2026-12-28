import api from './api';

export async function fetchCirculars({ status = 'All', category = 'All', search = '' } = {}) {
  const params = {};
  if (status !== 'All') params.status = status;
  if (category !== 'All') params.category = category;
  if (search.trim()) params.search = search.trim();

  const { data } = await api.get('/circulars', { params });
  return data;
}

export async function createCircular(payload) {
  const { data } = await api.post('/circulars', payload);
  return data;
}

export async function updateCircular(id, payload) {
  const { data } = await api.put(`/circulars/${id}`, payload);
  return data;
}

export async function deleteCircular(id) {
  const { data } = await api.delete(`/circulars/${id}`);
  return data;
}
