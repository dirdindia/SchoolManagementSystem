import axios from 'axios';

export function getBaseUrl() {
  return (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
}

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  (response) => {
    if (response.data && response.data.success === false) {
      const firstErr = response.data?.errors?.[0]?.message;
      return Promise.reject(new Error(firstErr || response.data?.message || 'Request failed.'));
    }
    return response;
  },
  (error) => {
    const payload = error.response?.data;
    const firstErr = payload?.errors?.[0]?.message;
    const message = firstErr || payload?.message || error.message || 'Network error.';
    return Promise.reject(new Error(message));
  }
);

export default api;
