import axios from 'axios';

export const PARENT_TOKEN_KEY = 'sms_parent_token';
export const PARENT_USER_KEY = 'sms_parent_user';
export const PARENT_CHILD_KEY = 'sms_parent_active_child_id';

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
  const token = localStorage.getItem(PARENT_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const activeChildId = localStorage.getItem(PARENT_CHILD_KEY);
  if (activeChildId) {
    config.headers['x-child-id'] = activeChildId;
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

export function getStoredParentAuth() {
  try {
    const token = localStorage.getItem(PARENT_TOKEN_KEY);
    const rawUser = localStorage.getItem(PARENT_USER_KEY);
    if (!token || !rawUser) return null;
    return { token, ...JSON.parse(rawUser) };
  } catch {
    return null;
  }
}

export function saveParentAuth(token, payload) {
  localStorage.setItem(PARENT_TOKEN_KEY, token);
  localStorage.setItem(PARENT_USER_KEY, JSON.stringify(payload));
  if (payload?.student?._id) {
    localStorage.setItem(PARENT_CHILD_KEY, payload.student._id);
  }
}

export function setStoredActiveChildId(childId) {
  if (childId) localStorage.setItem(PARENT_CHILD_KEY, childId);
  else localStorage.removeItem(PARENT_CHILD_KEY);
}

export function getStoredActiveChildId() {
  return localStorage.getItem(PARENT_CHILD_KEY) || '';
}

export function clearParentAuth() {
  localStorage.removeItem(PARENT_TOKEN_KEY);
  localStorage.removeItem(PARENT_USER_KEY);
  localStorage.removeItem(PARENT_CHILD_KEY);
}

export default api;
