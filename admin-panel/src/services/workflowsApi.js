import api from './api';

export async function fetchWorkflowSettings() {
  const { data } = await api.get('/workflows');
  return data;
}

export async function loadWorkflowDefaults() {
  const { data } = await api.post('/workflows/load-defaults');
  return data;
}

export async function createApprovalRule(payload) {
  const { data } = await api.post('/workflows/rules', payload);
  return data;
}

export async function updateApprovalRule(id, payload) {
  const { data } = await api.put(`/workflows/rules/${id}`, payload);
  return data;
}

export async function deleteApprovalRule(id) {
  const { data } = await api.delete(`/workflows/rules/${id}`);
  return data;
}

export async function saveIntegrationConfig(payload) {
  const { data } = await api.post('/workflows/integrations', payload);
  return data;
}

export async function updateIntegrationConfig(id, payload) {
  const { data } = await api.put(`/workflows/integrations/${id}`, payload);
  return data;
}

export async function deleteIntegrationConfig(id) {
  const { data } = await api.delete(`/workflows/integrations/${id}`);
  return data;
}
