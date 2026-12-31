import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchStaffPortalMe } from '../services/staffPortalApi';

const StaffPortalContext = createContext(null);

export function StaffPortalProvider({ auth, onLogout, children }) {
  const [selectedYearId, setSelectedYearId] = useState('');
  const [portalData, setPortalData] = useState(null);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadPortalMe = useCallback(() => {
    if (!auth?.token) return;
    fetchStaffPortalMe(selectedYearId)
      .then((data) => {
        setPortalData(data);
        if (!selectedYearId && data?.currentYear?._id) {
          setSelectedYearId(data.currentYear._id);
        }
      })
      .catch((err) => {
        if (err.message?.toLowerCase().includes('unauthorized')) {
          onLogout?.();
        }
      });
  }, [auth?.token, selectedYearId, onLogout]);

  useEffect(() => {
    loadPortalMe();
  }, [loadPortalMe]);

  const value = {
    auth,
    onLogout,
    selectedYearId,
    setSelectedYearId,
    portalData,
    loadPortalMe,
    user: portalData?.user || auth?.user || null,
    staffProfile: portalData?.staffProfile || null,
    schoolProfile: portalData?.schoolProfile || {},
    financialYears: portalData?.financialYears || [],
    currentYear: portalData?.currentYear || null,
    classes: portalData?.classes || [],
    classTeacherSections: portalData?.classTeacherSections || [],
    subjectAllocations: portalData?.subjectAllocations || [],
    pendingLeavesCount: portalData?.pendingLeavesCount || 0,
    toast,
    notify
  };

  return (
    <StaffPortalContext.Provider value={value}>
      {children}
    </StaffPortalContext.Provider>
  );
}

export function useStaffPortal() {
  const ctx = useContext(StaffPortalContext);
  if (!ctx) {
    throw new Error('useStaffPortal must be used inside StaffPortalProvider');
  }
  return ctx;
}
