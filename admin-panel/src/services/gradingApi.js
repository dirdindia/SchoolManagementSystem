import api from './api';

export async function fetchGradingScales() {
  const { data } = await api.get('/grading');
  return data.data?.scales || [];
}

export async function loadDefaultCbsePreset() {
  const { data } = await api.post('/grading/load-defaults');
  return data;
}

export async function createGradeRule(payload) {
  const { data } = await api.post('/grading/scales', payload);
  return data;
}

export async function updateGradeRule(id, payload) {
  const { data } = await api.put(`/grading/scales/${id}`, payload);
  return data;
}

export async function deleteGradeRule(id) {
  const { data } = await api.delete(`/grading/scales/${id}`);
  return data;
}
