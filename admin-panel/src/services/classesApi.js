import api from './api';

export async function fetchAcademicOverview(financialYearId = '') {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/classes', { params });
  return data.data;
}

export async function createSchoolClass(payload) {
  const { data } = await api.post('/classes', payload);
  return data;
}

export async function updateSchoolClass(id, payload) {
  const { data } = await api.put(`/classes/${id}`, payload);
  return data;
}

export async function deleteSchoolClass(id) {
  const { data } = await api.delete(`/classes/${id}`);
  return data;
}

export async function createSubject(payload) {
  const { data } = await api.post('/classes/subjects', payload);
  return data;
}

export async function updateSubject(id, payload) {
  const { data } = await api.put(`/classes/subjects/${id}`, payload);
  return data;
}

export async function deleteSubject(id) {
  const { data } = await api.delete(`/classes/subjects/${id}`);
  return data;
}

export async function updateAcademicMeta(payload) {
  const { data } = await api.put('/classes/meta', payload);
  return data;
}

export async function fetchClassAllocations(financialYearId) {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/classes/allocations', { params });
  return data;
}

export async function saveClassAllocation(payload) {
  const { data } = await api.put('/classes/allocations', payload);
  return data;
}

export async function copyClassAllocations(sourceFinancialYearId, targetFinancialYearId) {
  const { data } = await api.post('/classes/allocations/copy-from', {
    sourceFinancialYearId,
    targetFinancialYearId
  });
  return data;
}

export async function fetchTimetableWorkspace(financialYearId) {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/classes/timetable', { params });
  return data;
}

export async function savePeriodSchedule(payload) {
  const { data } = await api.put('/classes/timetable/schedule', payload);
  return data;
}

export async function loadDefaultBellSchedule(financialYearId) {
  const { data } = await api.post('/classes/timetable/schedule/load-defaults', { financialYearId });
  return data;
}

export async function saveSectionTimetable(payload) {
  const { data } = await api.put('/classes/timetable/section', payload);
  return data;
}
