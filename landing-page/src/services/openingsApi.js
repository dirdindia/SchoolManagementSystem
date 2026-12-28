import api from './api';

export async function fetchActivePublicOpenings() {
  const { data } = await api.get('/openings/public');
  return data.data;
}
