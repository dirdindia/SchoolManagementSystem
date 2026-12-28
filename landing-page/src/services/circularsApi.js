import api from './api';

export async function fetchPublicCirculars() {
  const { data } = await api.get('/circulars/public');
  return data.data || [];
}
