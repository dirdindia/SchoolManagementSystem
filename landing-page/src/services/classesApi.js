import api from './api';

export async function fetchPublicClasses() {
  const { data } = await api.get('/classes');
  return data.data;
}
