import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchParentProfile } from '../services/parentPortalApi';
import { getStoredActiveChildId, setStoredActiveChildId } from '../services/api';

const ParentPortalContext = createContext(null);

export function ParentPortalProvider({ auth, onLogout, children }) {
  const [selectedYearId, setSelectedYearId] = useState('');
  const [activeChildId, setActiveChildIdState] = useState(
    () => getStoredActiveChildId() || auth?.student?._id || ''
  );
  const [profileData, setProfileData] = useState(null);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const setActiveChildId = useCallback((nextId) => {
    setStoredActiveChildId(nextId);
    setActiveChildIdState(nextId);
  }, []);

  const refreshProfile = useCallback(() => {
    if (!auth?.token) return;
    fetchParentProfile(selectedYearId)
      .then((data) => {
        setProfileData(data);
        if (!selectedYearId && data?.currentYear?._id) {
          setSelectedYearId(data.currentYear._id);
        }
        if (data?.student?._id && data.student._id !== activeChildId) {
          setStoredActiveChildId(data.student._id);
          setActiveChildIdState(data.student._id);
        }
      })
      .catch((err) => {
        if (err.message?.toLowerCase().includes('unauthorized')) {
          onLogout?.();
        }
      });
  }, [auth?.token, selectedYearId, activeChildId, onLogout]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const value = {
    auth,
    onLogout,
    selectedYearId,
    setSelectedYearId,
    activeChildId,
    setActiveChildId,
    profileData,
    refreshProfile,
    guardianName: profileData?.guardianName || auth?.guardianName || 'Parent / Guardian',
    childrenList: profileData?.children || auth?.children || [],
    student: profileData?.student || auth?.student || null,
    schoolProfile: profileData?.schoolProfile || {},
    financialYears: profileData?.financialYears || [],
    currentYear: profileData?.currentYear || null,
    enrollment: profileData?.enrollment || null,
    classTeacherName: profileData?.classTeacherName || '',
    toast,
    notify
  };

  return (
    <ParentPortalContext.Provider value={value}>
      {children}
    </ParentPortalContext.Provider>
  );
}

export function useParentPortal() {
  const ctx = useContext(ParentPortalContext);
  if (!ctx) {
    throw new Error('useParentPortal must be used inside ParentPortalProvider');
  }
  return ctx;
}
