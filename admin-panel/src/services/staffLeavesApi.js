import api from './api';

export async function fetchStaffLeaves({
  financialYearId = '',
  status = 'All',
  search = '',
  page = 1,
  limit = 10
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (status && status !== 'All') params.status = status;
  if (search.trim()) params.search = search.trim();
  const { data } = await api.get('/staff-leaves', { params });
  return data;
}

export async function reviewStaffLeaveRequest(id, payload) {
  const { data } = await api.patch(`/staff-leaves/${id}/review`, payload);
  return data;
}
