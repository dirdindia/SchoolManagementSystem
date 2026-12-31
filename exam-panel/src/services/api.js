import axios from 'axios';

export const EXAM_TOKEN_KEY = 'sms_exam_token';
export const EXAM_USER_KEY = 'sms_exam_user';

export function getBaseUrl() {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  const host = window.location.hostname || 'localhost';
  return `http://${host}:5000/api`;
}

export function getStoredExamAuth() {
  try {
    const token = localStorage.getItem(EXAM_TOKEN_KEY);
    const userRaw = localStorage.getItem(EXAM_USER_KEY);
    if (!token || !userRaw) return null;
    return { token, user: JSON.parse(userRaw) };
  } catch {
    return null;
  }
}

export function saveExamAuth(token, user) {
  localStorage.setItem(EXAM_TOKEN_KEY, token);
  localStorage.setItem(EXAM_USER_KEY, JSON.stringify(user));
}

export function clearExamAuth() {
  localStorage.removeItem(EXAM_TOKEN_KEY);
  localStorage.removeItem(EXAM_USER_KEY);
}

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 20000
});

api.interceptors.request.use((config) => {
  const auth = getStoredExamAuth();
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err?.response?.data?.message ||
      err?.response?.data?.errors?.[0]?.message ||
      err.message ||
      'Request failed';
    return Promise.reject(new Error(msg));
  }
);

export default api;
