import axios from 'axios';

export const STAFF_TOKEN_KEY = 'sms_staff_token';
export const STAFF_USER_KEY = 'sms_staff_user';

export function getBaseUrl() {
  return import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
}

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STAFF_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMsg = error.response?.data?.message;
    const validationMsg = error.response?.data?.errors?.[0]?.message;
    const message = validationMsg || serverMsg || error.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

export function getStoredStaffAuth() {
  try {
    const token = localStorage.getItem(STAFF_TOKEN_KEY);
    const rawUser = localStorage.getItem(STAFF_USER_KEY);
    if (!token || !rawUser) return null;
    return { token, user: JSON.parse(rawUser) };
  } catch {
    return null;
  }
}

export function saveStaffAuth(token, user) {
  localStorage.setItem(STAFF_TOKEN_KEY, token);
  localStorage.setItem(STAFF_USER_KEY, JSON.stringify(user));
}

export function clearStaffAuth() {
  localStorage.removeItem(STAFF_TOKEN_KEY);
  localStorage.removeItem(STAFF_USER_KEY);
}

export default api;
