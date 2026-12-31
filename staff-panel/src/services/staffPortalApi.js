import api, { clearStaffAuth, saveStaffAuth } from './api';

export async function fetchPublicSchoolBrand() {
  const { data } = await api.get('/school-profile');
  return data.data;
}

export async function loginStaff({ identifier, password }) {
  const { data } = await api.post('/staff-portal/login', { identifier, password });
  if (data.token && data.user) {
    saveStaffAuth(data.token, data.user);
  }
  return data;
}

export function logoutStaff() {
  clearStaffAuth();
}

export async function fetchStaffPortalMe(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/staff-portal/me', { params });
  return data.data;
}

export async function fetchStaffTimetable(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/staff-portal/timetable', { params });
  return data.data;
}

export async function fetchClassAttendance({ financialYearId, date, classId, sectionName, mode = 'daily', slotNo = 0 }) {
  const { data } = await api.get('/staff-portal/attendance', {
    params: { financialYearId, date, classId, sectionName, mode, slotNo }
  });
  return data.data;
}

export async function saveClassAttendance(payload) {
  const { data } = await api.post('/staff-portal/attendance', payload);
  return data;
}

export async function fetchHomework({ financialYearId, classId = 'All', page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (classId && classId !== 'All') params.classId = classId;
  const { data } = await api.get('/staff-portal/homework', { params });
  return data;
}

export async function createHomework(payload) {
  const { data } = await api.post('/staff-portal/homework', payload);
  return data;
}

export async function deleteHomework(id) {
  const { data } = await api.delete(`/staff-portal/homework/${id}`);
  return data;
}

export async function fetchStudentLeaves({ financialYearId, status = 'All', page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (status && status !== 'All') params.status = status;
  const { data } = await api.get('/staff-portal/leaves', { params });
  return data;
}

export async function reviewStudentLeave(id, payload) {
  const { data } = await api.patch(`/staff-portal/leaves/${id}`, payload);
  return data;
}

export async function fetchClassStudents({ financialYearId, classId = 'All', sectionName = 'All', search = '', page = 1, limit = 15 } = {}) {
  const params = { financialYearId, page, limit };
  if (classId && classId !== 'All') params.classId = classId;
  if (sectionName && sectionName !== 'All') params.sectionName = sectionName;
  if (search.trim()) params.search = search.trim();
  const { data } = await api.get('/students', { params });
  return data;
}

export async function fetchMySalaryPayouts(opts = {}) {
  const normalized = typeof opts === 'string' ? { financialYearId: opts } : opts || {};
  const { financialYearId = '', page = 1, limit = 12 } = normalized;
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/staff-portal/salary', { params });
  return data;
}

export async function fetchStaffNotices({ page = 1, limit = 10 } = {}) {
  const { data } = await api.get('/staff-portal/notices', { params: { page, limit } });
  return data;
}

export async function fetchStaffNotifications() {
  const { data } = await api.get('/notifications');
  return data;
}

export async function markStaffNotificationRead(id) {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data;
}

export async function markAllStaffNotificationsRead() {
  const { data } = await api.patch('/notifications/read-all');
  return data;
}

export async function changeStaffPassword(payload) {
  const { data } = await api.post('/staff-portal/change-password', payload);
  return data;
}

export async function updateStaffProfile(payload) {
  const { data } = await api.put('/staff-portal/profile', payload);
  return data;
}

export async function fetchMyLeaves({ financialYearId, page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  const { data } = await api.get('/staff-portal/my-leaves', { params });
  return data;
}

export async function submitMyLeave(payload) {
  const { data } = await api.post('/staff-portal/my-leaves', payload);
  return data;
}

export async function cancelMyLeave(id) {
  const { data } = await api.delete(`/staff-portal/my-leaves/${id}`);
  return data;
}

export async function fetchTeacherHousesAndClubs({ financialYearId = '', houseName = 'All', page = 1, limit = 10 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (houseName && houseName !== 'All') params.houseName = houseName;
  const { data } = await api.get('/staff-portal/houses-clubs', { params });
  return data;
}

export async function awardHousePoints(payload) {
  const { data } = await api.post('/staff-portal/house-points', payload);
  return data;
}

export async function deleteHousePointEntry(id) {
  const { data } = await api.delete(`/staff-portal/house-points/${id}`);
  return data;
}

export async function createSchoolClub(payload) {
  const { data } = await api.post('/staff-portal/clubs', payload);
  return data;
}

export async function deleteSchoolClub(id) {
  const { data } = await api.delete(`/staff-portal/clubs/${id}`);
  return data;
}

export async function fetchStaffParentMessages({ financialYearId = '', status = 'All', search = '', page = 1, limit = 8 } = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (status && status !== 'All') params.status = status;
  if (search.trim()) params.search = search.trim();
  const { data } = await api.get('/staff-portal/parent-messages', { params });
  return data;
}

export async function replyStaffParentMessage(id, payload) {
  const { data } = await api.post(`/staff-portal/parent-messages/${id}/reply`, payload);
  return data;
}

export async function fetchTeacherGradebook({ financialYearId = '', examScheduleId = '', sectionName = 'A' } = {}) {
  const params = {};
  if (financialYearId) params.financialYearId = financialYearId;
  if (examScheduleId) params.examScheduleId = examScheduleId;
  if (sectionName) params.sectionName = sectionName;
  const { data } = await api.get('/staff-portal/gradebook', { params });
  return data.data;
}

export async function saveTeacherGradebookMarks(payload) {
  const { data } = await api.post('/staff-portal/gradebook', payload);
  return data;
}
