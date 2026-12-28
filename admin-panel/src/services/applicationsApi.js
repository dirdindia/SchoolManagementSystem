import api from './api';

export async function fetchApplications(status = 'All') {
  const params = status && status !== 'All' ? { status } : {};
  const { data } = await api.get('/applications', { params });
  return data;
}

export async function updateApplicationStage(id, body) {
  const { data } = await api.patch(`/applications/${id}/stage`, body);
  return data;
}

export async function approveApplicationAndIssueLogin(id, body) {
  const { data } = await api.post(`/applications/${id}/approve`, body);
  return data;
}
