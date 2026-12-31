import api from './api';

export async function fetchParentGrievancesAdmin({
  financialYearId = '',
  status = 'All',
  category = 'All',
  search = '',
  page = 1,
  limit = 10
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (status && status !== 'All') params.status = status;
  if (category && category !== 'All') params.category = category;
  if (search.trim()) params.search = search.trim();
  const { data } = await api.get('/parent-grievances', { params });
  return data;
}

export async function reviewParentGrievance(id, payload) {
  const { data } = await api.patch(`/parent-grievances/${id}/review`, payload);
  return data;
}
