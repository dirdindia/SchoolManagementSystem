import api, { saveParentAuth } from './api';

export async function fetchPublicSchoolBrand() {
  const { data } = await api.get('/school-profile');
  return data.data;
}

export async function loginParent({ identifier, password, studentId = '' }) {
  const { data } = await api.post('/parent-portal/login', { identifier, password, studentId });
  if (data.token && data.student) {
    saveParentAuth(data.token, {
      guardianName: data.guardianName,
      student: data.student,
      children: data.children || []
    });
  }
  return data;
}

export async function fetchParentProfile(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/parent-portal/me', { params });
  return data.data;
}

export async function fetchParentFamilySummary(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/parent-portal/family-summary', { params });
  return data.data;
}

export async function fetchParentMessages({ financialYearId = '', page = 1, limit = 8 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/parent-portal/messages', { params });
  return data;
}

export async function createParentMessageThread(payload) {
  const { data } = await api.post('/parent-portal/messages', payload);
  return data;
}

export async function replyParentMessageThread(id, payload) {
  const { data } = await api.post(`/parent-portal/messages/${id}/reply`, payload);
  return data;
}

export async function fetchMyGrievances({ financialYearId = '', status = 'All', page = 1, limit = 8 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (status && status !== 'All') params.status = status;
  const { data } = await api.get('/parent-portal/grievances', { params });
  return data;
}

export async function submitParentGrievance(payload) {
  const { data } = await api.post('/parent-portal/grievances', payload);
  return data;
}

export async function withdrawParentGrievance(id) {
  const { data } = await api.delete(`/parent-portal/grievances/${id}`);
  return data;
}

export async function updateStudentProfile(payload) {
  const { data } = await api.put('/parent-portal/profile', payload);
  return data;
}

export async function changeStudentPassword(payload) {
  const { data } = await api.post('/parent-portal/change-password', payload);
  return data;
}

export async function fetchStudentAcademics(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/parent-portal/academics', { params });
  return data.data;
}

export async function fetchStudentFees(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/parent-portal/fees', { params });
  return data.data;
}

export async function createStudentFeeOrder(payload) {
  const { data } = await api.post('/parent-portal/fees/create-order', payload);
  return data.data;
}

export async function verifyStudentFeePayment(payload) {
  const { data } = await api.post('/parent-portal/fees/verify-pay', payload);
  return data;
}

export async function fetchStudentNotices({ category = 'All', page = 1, limit = 15 } = {}) {
  const params = { page, limit };
  if (category && category !== 'All') params.category = category;
  const { data } = await api.get('/parent-portal/notices', { params });
  return data;
}

export async function fetchStudentGrading() {
  const { data } = await api.get('/parent-portal/grading');
  return data.data || [];
}

export async function fetchStudentExams(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/parent-portal/exams', { params });
  return data.data;
}

export async function fetchStudentLeaves({ financialYearId = '', page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/parent-portal/leaves', { params });
  return data;
}

export async function submitStudentLeave(payload) {
  const { data } = await api.post('/parent-portal/leaves', payload);
  return data;
}

export async function cancelStudentLeave(id) {
  const { data } = await api.delete(`/parent-portal/leaves/${id}`);
  return data;
}

export async function fetchStudentCertificates({ financialYearId = '', page = 1, limit = 8 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/parent-portal/certificates', { params });
  return data;
}

export async function submitStudentCertificateRequest(payload) {
  const { data } = await api.post('/parent-portal/certificates', payload);
  return data;
}

export async function cancelStudentCertificateRequest(id) {
  const { data } = await api.delete(`/parent-portal/certificates/${id}`);
  return data;
}

export async function fetchParentNotifications() {
  const { data } = await api.get('/parent-portal/notifications');
  return data;
}

export async function markParentNotificationRead(id) {
  const { data } = await api.patch(`/parent-portal/notifications/${encodeURIComponent(id)}/read`);
  return data;
}

export async function markAllParentNotificationsRead() {
  const { data } = await api.patch('/parent-portal/notifications/read-all');
  return data;
}

export async function fetchStudentAttendance(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/parent-portal/attendance', { params });
  return data.data;
}

export async function fetchStudentHomework({ financialYearId = '', page = 1, limit = 15 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/parent-portal/homework', { params });
  return data;
}

export async function fetchStudentHousesAndClubs({ financialYearId = '', page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/parent-portal/houses-clubs', { params });
  return data;
}

export async function toggleStudentClubMembership(clubId) {
  const { data } = await api.post(`/parent-portal/clubs/${clubId}/toggle`);
  return data;
}
