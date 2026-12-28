import api from './api';

export async function fetchAlumni({ search = '', batchYear = '', mentorOnly = false } = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (batchYear) params.batchYear = batchYear;
  if (mentorOnly) params.mentorOnly = 'true';

  const { data } = await api.get('/alumni', { params });
  return data;
}

export async function createAlumni(payload) {
  const { data } = await api.post('/alumni', payload);
  return data;
}

export async function updateAlumni(id, payload) {
  const { data } = await api.put(`/alumni/${id}`, payload);
  return data;
}

export async function deleteAlumni(id) {
  const { data } = await api.delete(`/alumni/${id}`);
  return data;
}
