import api, { clearExamAuth, saveExamAuth } from './api';

export async function fetchPublicSchoolBrand() {
  const { data } = await api.get('/school-profile');
  return data.data;
}

export async function loginExamPortal({ identifier, password }) {
  const { data } = await api.post('/exams/login', { identifier, password });
  if (data.token && data.user) {
    saveExamAuth(data.token, data.user);
  }
  return data;
}

export function logoutExamPortal() {
  clearExamAuth();
}

export async function fetchExamBootstrap(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/exams/bootstrap', { params });
  return data.data;
}

export async function fetchExamTerms({ financialYearId = '', page = 1, limit = 20 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/exams/terms', { params });
  return data;
}

export async function createExamTerm(payload) {
  const { data } = await api.post('/exams/terms', payload);
  return data;
}

export async function updateExamTerm(id, payload) {
  const { data } = await api.put(`/exams/terms/${id}`, payload);
  return data;
}

export async function toggleExamTerm(id, payload) {
  const { data } = await api.patch(`/exams/terms/${id}/toggle`, payload);
  return data;
}

export async function deleteExamTerm(id) {
  const { data } = await api.delete(`/exams/terms/${id}`);
  return data;
}

export async function fetchExamSchedules({
  financialYearId = '',
  examTermId = '',
  classId = '',
  page = 1,
  limit = 40
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (examTermId) params.examTermId = examTermId;
  if (classId) params.classId = classId;
  const { data } = await api.get('/exams/schedules', { params });
  return data;
}

export async function upsertExamSchedule(payload) {
  const { data } = await api.post('/exams/schedules', payload);
  return data;
}

export async function deleteExamSchedule(id) {
  const { data } = await api.delete(`/exams/schedules/${id}`);
  return data;
}

export async function fetchMarksSheet({ examScheduleId, sectionName = 'A' }) {
  const { data } = await api.get('/exams/marks-sheet', {
    params: { examScheduleId, sectionName }
  });
  return data.data;
}

export async function saveMarksSheet(payload) {
  const { data } = await api.post('/exams/marks-sheet', payload);
  return data;
}

export async function applyGraceModeration(payload) {
  const { data } = await api.post('/exams/moderation', payload);
  return data;
}

export async function fetchMarksProgress(examTermId) {
  const { data } = await api.get('/exams/marks-progress', {
    params: { examTermId }
  });
  return data.data;
}

export async function fetchAdmitCards({
  financialYearId = '',
  examTermId = '',
  classId = '',
  sectionName = '',
  page = 1,
  limit = 20
} = {}) {
  const params = { examTermId, page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (classId) params.classId = classId;
  if (sectionName) params.sectionName = sectionName;
  const { data } = await api.get('/exams/admit-cards', { params });
  return data;
}

export async function fetchExamResults({
  financialYearId = '',
  examTermId = '',
  classId = '',
  sectionName = '',
  page = 1,
  limit = 20
} = {}) {
  const params = { examTermId, page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (classId) params.classId = classId;
  if (sectionName) params.sectionName = sectionName;
  const { data } = await api.get('/exams/results', { params });
  return data;
}

export async function fetchExamNotifications() {
  const { data } = await api.get('/exams/notifications');
  return data;
}

export async function markExamNotificationRead(id) {
  const { data } = await api.patch(`/exams/notifications/${id}/read`);
  return data;
}

export async function markAllExamNotificationsRead() {
  const { data } = await api.patch('/exams/notifications/read-all');
  return data;
}
