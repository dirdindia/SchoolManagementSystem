import api from './api';

export async function fetchStudents({
  financialYearId,
  page = 1,
  limit = 10,
  search = '',
  classId = 'All',
  sectionName = 'All',
  house = 'All',
  feeStatus = 'All'
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (search.trim()) params.search = search.trim();
  if (classId && classId !== 'All') params.classId = classId;
  if (sectionName && sectionName !== 'All') params.sectionName = sectionName;
  if (house && house !== 'All') params.house = house;
  if (feeStatus && feeStatus !== 'All') params.feeStatus = feeStatus;

  const { data } = await api.get('/students', { params });
  return data;
}

export async function fetchStudentById(id) {
  const { data } = await api.get(`/students/${id}`);
  return data;
}

export async function createStudentAdmission(payload) {
  const { data } = await api.post('/students', payload);
  return data;
}

export async function updateStudent(id, payload) {
  const { data } = await api.put(`/students/${id}`, payload);
  return data;
}

export async function deleteStudentEnrollment(id, financialYearId) {
  const { data } = await api.delete(`/students/${id}`, { params: { financialYearId } });
  return data;
}

export async function promoteStudents(payload) {
  const { data } = await api.post('/students/promote', payload);
  return data;
}
