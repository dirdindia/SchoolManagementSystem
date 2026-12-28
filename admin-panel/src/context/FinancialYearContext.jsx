import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchFinancialYears } from '../services/financialYearApi';

const STORAGE_KEY = 'gurukul_selected_fy_id';
const FinancialYearContext = createContext(null);

export function FinancialYearProvider({ children }) {
  const [financialYears, setFinancialYears] = useState([]);
  const [selectedYearId, setSelectedYearIdState] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [loading, setLoading] = useState(true);

  const setSelectedYearId = useCallback((id) => {
    setSelectedYearIdState(id);
    if (id) {
      localStorage.setItem(STORAGE_KEY, id);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const refreshFinancialYears = useCallback(async (preferredId = '') => {
    setLoading(true);
    try {
      const res = await fetchFinancialYears();
      const rows = res.data || [];
      setFinancialYears(rows);

      setSelectedYearIdState((currentId) => {
        const candidateId = preferredId || currentId;
        const stillExists = rows.some((y) => y._id === candidateId);
        if (stillExists) {
          localStorage.setItem(STORAGE_KEY, candidateId);
          return candidateId;
        }
        const fallback = res.activeYear?._id || rows[0]?._id || '';
        if (fallback) localStorage.setItem(STORAGE_KEY, fallback);
        else localStorage.removeItem(STORAGE_KEY);
        return fallback;
      });
    } catch {
      // Keep UI smooth if backend temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshFinancialYears();
  }, [refreshFinancialYears]);

  const selectedYear = useMemo(
    () => financialYears.find((y) => y._id === selectedYearId) || financialYears.find((y) => y.isActive) || financialYears[0] || null,
    [financialYears, selectedYearId]
  );

  const activeYear = useMemo(
    () => financialYears.find((y) => y.isActive) || null,
    [financialYears]
  );

  return (
    <FinancialYearContext.Provider
      value={{
        financialYears,
        selectedYearId: selectedYear?._id || '',
        selectedYear,
        activeYear,
        loading,
        setSelectedYearId,
        refreshFinancialYears
      }}
    >
      {children}
    </FinancialYearContext.Provider>
  );
}

export function useFinancialYear() {
  const ctx = useContext(FinancialYearContext);
  if (!ctx) {
    throw new Error('useFinancialYear must be used inside FinancialYearProvider');
  }
  return ctx;
}
