import api from './api';

export async function fetchFeeLedger({
  financialYearId,
  page = 1,
  limit = 10,
  search = '',
  status = 'All',
  classId = 'All',
  sectionName = 'All'
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'All') params.status = status;
  if (classId && classId !== 'All') params.classId = classId;
  if (sectionName && sectionName !== 'All') params.sectionName = sectionName;

  const { data } = await api.get('/fees/ledger', { params });
  return data;
}

export async function fetchFeeReceipts({
  financialYearId,
  studentId = '',
  page = 1,
  limit = 10,
  search = ''
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (studentId) params.studentId = studentId;
  if (search.trim()) params.search = search.trim();

  const { data } = await api.get('/fees/receipts', { params });
  return data;
}

export async function collectStudentFee(payload) {
  const { data } = await api.post('/fees/collect', payload);
  return data;
}

export async function voidFeeReceipt(id) {
  const { data } = await api.delete(`/fees/receipts/${id}`);
  return data;
}

export async function fetchPayrollRegister({
  financialYearId,
  month,
  page = 1,
  limit = 10,
  search = '',
  status = 'All'
} = {}) {
  const params = { page, limit };
  if (financialYearId) params.financialYearId = financialYearId;
  if (month) params.month = month;
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'All') params.status = status;

  const { data } = await api.get('/fees/payroll', { params });
  return data;
}

export async function releaseStaffSalary(payload) {
  const { data } = await api.post('/fees/payroll/pay', payload);
  return data;
}
