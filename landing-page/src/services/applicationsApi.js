import api from './api';

export async function submitCareerApplication(formData) {
  const { data } = await api.post('/applications', formData);
  return data;
}

export async function trackCareerApplication({ applicationId, email }) {
  const { data } = await api.post('/applications/track', { applicationId, email });
  return data.data;
}
