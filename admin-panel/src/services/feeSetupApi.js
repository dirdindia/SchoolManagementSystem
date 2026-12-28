import api from './api';

export async function fetchFeeSetup(financialYearId) {
  const params = financialYearId ? { financialYearId } : {};
  const { data } = await api.get('/fees/setup', { params });
  return data;
}

export async function saveFeeSetupConfig(payload) {
  const { data } = await api.put('/fees/setup/config', payload);
  return data;
}

export async function saveClassFeeSlabs(payload) {
  const { data } = await api.put('/fees/setup/slabs', payload);
  return data;
}

export async function deleteClassFeeSlab(slabId) {
  const { data } = await api.delete(`/fees/setup/slabs/${slabId}`);
  return data;
}

export async function copyFeeSetupFromYear(sourceFinancialYearId, targetFinancialYearId) {
  const { data } = await api.post('/fees/setup/copy-from', {
    sourceFinancialYearId,
    targetFinancialYearId
  });
  return data;
}
