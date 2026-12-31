import api from './api';

export async function fetchCertificateRequests({
  financialYearId = '',
  status = 'All',
  certificateType = 'All',
  search = '',
  page = 1,
  limit = 10
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (status && status !== 'All') params.status = status;
  if (certificateType && certificateType !== 'All') params.certificateType = certificateType;
  if (search.trim()) params.search = search.trim();
  const { data } = await api.get('/certificates', { params });
  return data;
}

export async function reviewCertificateRequest(id, payload) {
  const { data } = await api.patch(`/certificates/${id}/review`, payload);
  return data;
}
