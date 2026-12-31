import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchStudentProfile } from '../services/studentPortalApi';

const StudentPortalContext = createContext(null);

export function StudentPortalProvider({ auth, onLogout, children }) {
  const [selectedYearId, setSelectedYearId] = useState('');
  const [profileData, setProfileData] = useState(null);
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const refreshProfile = useCallback(() => {
    if (!auth?.token) return;
    fetchStudentProfile(selectedYearId)
      .then((data) => {
        setProfileData(data);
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
    refreshProfile();
  }, [refreshProfile]);

  const value = {
    auth,
    onLogout,
    selectedYearId,
    setSelectedYearId,
    profileData,
    refreshProfile,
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
    <StudentPortalContext.Provider value={value}>
      {children}
    </StudentPortalContext.Provider>
  );
}

export function useStudentPortal() {
  const ctx = useContext(StudentPortalContext);
  if (!ctx) {
    throw new Error('useStudentPortal must be used inside StudentPortalProvider');
  }
  return ctx;
}
