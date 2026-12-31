import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchExamBootstrap } from '../services/examPortalApi';

const ExamPortalContext = createContext(null);

export function ExamPortalProvider({ auth, onLogout, children }) {
  const [selectedYearId, setSelectedYearId] = useState('');
  const [bootstrap, setBootstrap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3600);
  };

  const loadBootstrap = useCallback(() => {
    if (!auth?.token) return;
    setLoading(true);
    fetchExamBootstrap(selectedYearId)
      .then((data) => {
        setBootstrap(data);
        if (!selectedYearId && data?.activeYear?._id) {
          setSelectedYearId(data.activeYear._id);
        }
      })
      .catch((err) => {
        if (err.message?.toLowerCase().includes('unauthorized')) {
          onLogout?.();
        }
      })
      .finally(() => setLoading(false));
  }, [auth?.token, selectedYearId, onLogout]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const value = {
    auth,
    onLogout,
    selectedYearId,
    setSelectedYearId,
    bootstrap,
    loading,
    loadBootstrap,
    user: bootstrap?.user || auth?.user || null,
    schoolProfile: bootstrap?.schoolProfile || {},
    financialYears: bootstrap?.financialYears || [],
    activeYear: bootstrap?.activeYear || null,
    classes: bootstrap?.classes || [],
    subjects: bootstrap?.subjects || [],
    gradingScales: bootstrap?.gradingScales || [],
    terms: bootstrap?.terms || [],
    stats: bootstrap?.stats || {},
    toast,
    notify
  };

  return (
    <ExamPortalContext.Provider value={value}>
      {children}
    </ExamPortalContext.Provider>
  );
}

export function useExamPortal() {
  const ctx = useContext(ExamPortalContext);
  if (!ctx) {
    throw new Error('useExamPortal must be used inside ExamPortalProvider');
  }
  return ctx;
}
