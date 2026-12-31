import api, { clearStudentAuth, saveStudentAuth } from './api';

export async function fetchPublicSchoolBrand() {
  const { data } = await api.get('/school-profile');
  return data.data;
}

export async function loginStudent({ identifier, password, studentId = '' }) {
  const { data } = await api.post('/student-portal/login', {
    identifier,
    password,
    studentId
  });

  if (data.token && data.student) {
    saveStudentAuth(data.token, data.student);
  }
  return data;
}

export function logoutStudent() {
  clearStudentAuth();
}

export async function changeStudentPassword(payload) {
  const { data } = await api.post('/student-portal/change-password', payload);
  return data;
}

export async function updateStudentProfile(payload) {
  const { data } = await api.put('/student-portal/profile', payload);
  return data;
}

export async function fetchStudentProfile(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/student-portal/me', { params });
  return data.data;
}

export async function fetchStudentAcademics(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/student-portal/academics', { params });
  return data.data;
}

export async function fetchStudentFees(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/student-portal/fees', { params });
  return data.data;
}

export async function createStudentFeeOrder(payload) {
  const { data } = await api.post('/student-portal/fees/create-order', payload);
  return data.data;
}

export async function verifyStudentFeePayment(payload) {
  const { data } = await api.post('/student-portal/fees/verify-pay', payload);
  return data;
}

export async function fetchStudentNotices({ page = 1, limit = 10, category = 'All' } = {}) {
  const params = { page, limit };
  if (category && category !== 'All') params.category = category;
  const { data } = await api.get('/student-portal/notices', { params });
  return data;
}

export async function fetchStudentGrading() {
  const { data } = await api.get('/student-portal/grading');
  return data.data || [];
}

export async function fetchStudentLeaves({ financialYearId = '', page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/student-portal/leaves', { params });
  return data;
}

export async function submitStudentLeave(payload) {
  const { data } = await api.post('/student-portal/leaves', payload);
  return data;
}

export async function cancelStudentLeave(id) {
  const { data } = await api.delete(`/student-portal/leaves/${id}`);
  return data;
}

export async function fetchStudentCertificates({ financialYearId = '', page = 1, limit = 8 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/student-portal/certificates', { params });
  return data;
}

export async function submitStudentCertificateRequest(payload) {
  const { data } = await api.post('/student-portal/certificates', payload);
  return data;
}

export async function cancelStudentCertificateRequest(id) {
  const { data } = await api.delete(`/student-portal/certificates/${id}`);
  return data;
}

export async function fetchStudentNotifications() {
  const { data } = await api.get('/student-portal/notifications');
  return data;
}

export async function markStudentNotificationRead(id) {
  const { data } = await api.patch(`/student-portal/notifications/${encodeURIComponent(id)}/read`);
  return data;
}

export async function markAllStudentNotificationsRead() {
  const { data } = await api.patch('/student-portal/notifications/read-all');
  return data;
}

export async function fetchStudentAttendance(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/student-portal/attendance', { params });
  return data.data;
}

export async function fetchStudentExams(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/student-portal/exams', { params });
  return data.data;
}

export async function fetchStudentHomework({ financialYearId = '', page = 1, limit = 15 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/student-portal/homework', { params });
  return data;
}

export async function fetchStudentHousesAndClubs({ financialYearId = '', page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/student-portal/houses-clubs', { params });
  return data;
}

export async function toggleStudentClubMembership(clubId) {
  const { data } = await api.post(`/student-portal/clubs/${clubId}/toggle`);
  return data;
}
