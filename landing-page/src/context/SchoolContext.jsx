import React, { createContext, useContext, useEffect, useState } from 'react';
import { schoolDetails } from '../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SchoolContext = createContext();

function mergeSchoolInfo(apiData) {
  if (!apiData) {
    return {
      ...schoolDetails,
      board: 'CBSE',
      affiliationNo: '2130849',
      schoolCode: '25104',
      logoUrl: '/school-logo.svg',
      city: 'New Delhi',
      state: 'Delhi NCR',
      pinCode: '110070'
    };
  }
  const fullAddress = [apiData.address, apiData.city, apiData.pinCode]
    .filter(Boolean)
    .join(', ');

  return {
    ...schoolDetails,
    name: apiData.name || schoolDetails.name,
    shortName: apiData.shortName || schoolDetails.shortName,
    tagline: apiData.tagline || schoolDetails.tagline,
    established: apiData.established || schoolDetails.established,
    motto: apiData.motto || schoolDetails.motto,
    board: apiData.board || 'CBSE',
    affiliationNo: apiData.affiliationNo || '2130849',
    schoolCode: apiData.schoolCode || '25104',
    udiseCode: apiData.udiseCode || '',
    principalName: apiData.principalName || '',
    vision: apiData.vision || '',
    mission: apiData.mission || '',
    logoUrl: apiData.logoUrl || '/school-logo.svg',
    city: apiData.city || 'New Delhi',
    contact: {
      phone: apiData.phone || schoolDetails.contact.phone,
      admissionHelpline: apiData.admissionHelpline || schoolDetails.contact.admissionHelpline,
      email: apiData.admissionsEmail || apiData.email || schoolDetails.contact.email,
      supportEmail: apiData.supportEmail || schoolDetails.contact.supportEmail,
      address: fullAddress || schoolDetails.contact.address,
      timings: apiData.timings || schoolDetails.contact.timings
    }
  };
}

export const SchoolProvider = ({ children }) => {
  const [isAdmissionModalOpen, setIsAdmissionModalOpen] = useState(false);
  const [isPanelPortalOpen, setIsPanelPortalOpen] = useState(false);
  const [isCareerModalOpen, setIsCareerModalOpen] = useState(false);
  const [selectedCareerRole, setSelectedCareerRole] = useState('teacher');
  const [notification, setNotification] = useState(null);
  const [schoolInfo, setSchoolInfo] = useState(() => mergeSchoolInfo(null));

  useEffect(() => {
    fetch(`${API_BASE}/school-profile`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.success && payload?.data) {
          setSchoolInfo(mergeSchoolInfo(payload.data));
        }
      })
      .catch(() => {
        // Keep defaults smoothly if backend offline
      });
  }, []);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const openCareerApply = (roleId = 'teacher') => {
    setSelectedCareerRole(roleId);
    setIsCareerModalOpen(true);
  };

  return (
    <SchoolContext.Provider
      value={{
        schoolInfo,
        isAdmissionModalOpen,
        setIsAdmissionModalOpen,
        isPanelPortalOpen,
        setIsPanelPortalOpen,
        isCareerModalOpen,
        setIsCareerModalOpen,
        selectedCareerRole,
        setSelectedCareerRole,
        openCareerApply,
        notification,
        showNotification
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};
