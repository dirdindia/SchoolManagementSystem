import axios from 'axios';

export const STUDENT_TOKEN_KEY = 'sms_student_token';
export const STUDENT_USER_KEY = 'sms_student_user';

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
  const token = localStorage.getItem(STUDENT_TOKEN_KEY);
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

export function getStoredStudentAuth() {
  try {
    const token = localStorage.getItem(STUDENT_TOKEN_KEY);
    const rawUser = localStorage.getItem(STUDENT_USER_KEY);
    if (!token || !rawUser) return null;
    return { token, student: JSON.parse(rawUser) };
  } catch {
    return null;
  }
}

export function saveStudentAuth(token, student) {
  localStorage.setItem(STUDENT_TOKEN_KEY, token);
  localStorage.setItem(STUDENT_USER_KEY, JSON.stringify(student));
}

export function clearStudentAuth() {
  localStorage.removeItem(STUDENT_TOKEN_KEY);
  localStorage.removeItem(STUDENT_USER_KEY);
}

export default api;
