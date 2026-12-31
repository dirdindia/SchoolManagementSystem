import api from './api';

export async function fetchFinancialYears() {
  const { data } = await api.get('/financial-years');
  return data;
}

export async function createFinancialYear(payload) {
  const { data } = await api.post('/financial-years', payload);
  return data;
}

export async function updateFinancialYear(id, payload) {
  const { data } = await api.put(`/financial-years/${id}`, payload);
  return data;
}

export async function activateFinancialYear(id) {
  const { data } = await api.patch(`/financial-years/${id}/activate`);
  return data;
}

export async function toggleLockFinancialYear(id) {
  const { data } = await api.patch(`/financial-years/${id}/lock`);
  return data;
}

export async function deleteFinancialYear(id) {
  const { data } = await api.delete(`/financial-years/${id}`);
  return data;
}

export async function fetchHolidays(financialYearId, type = 'All') {
  const params = type && type !== 'All' ? { type } : {};
  const { data } = await api.get(`/financial-years/${financialYearId}/holidays`, { params });
  return data;
}

export async function createHoliday(financialYearId, payload) {
  const { data } = await api.post(`/financial-years/${financialYearId}/holidays`, payload);
  return data;
}

export async function deleteHoliday(financialYearId, holidayId) {
  const { data } = await api.delete(`/financial-years/${financialYearId}/holidays/${holidayId}`);
  return data;
}

export async function cloneFinancialYearSetup(payload) {
  const { data } = await api.post('/financial-years/clone-setup', payload);
  return data;
}
