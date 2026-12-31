import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ParentPortalProvider, useParentPortal } from './context/ParentPortalContext';
import { getStoredParentAuth, clearParentAuth } from './services/api';

import { LoginPage } from './pages/LoginPage';
import { ParentHomeView } from './pages/ParentHomeView';
import { StudentNoticesPage } from './pages/StudentNoticesPage';
import { StudentTimetablePage } from './pages/StudentTimetablePage';
import { StudentAttendancePage } from './pages/StudentAttendancePage';
import { StudentHomeworkPage } from './pages/StudentHomeworkPage';
import { StudentExamsPage } from './pages/StudentExamsPage';
import { StudentFeesView } from './pages/StudentFeesView';
import { StudentLeavePage } from './pages/StudentLeavePage';
import { StudentTransportPage } from './pages/StudentTransportPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { StudentCertificatesPage } from './pages/StudentCertificatesPage';
import { ParentMessagesPage } from './pages/ParentMessagesPage';
import { ParentGrievancePage } from './pages/ParentGrievancePage';
import { StudentPlaceholderPage } from './pages/StudentPlaceholderPage';

function ParentAuthenticatedShell() {
  const { activeChildId } = useParentPortal();
  return (
    <Layout key={activeChildId || 'default-child'}>
      <Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/" element={<ParentHomeView />} />
        <Route path="/notices" element={<StudentNoticesPage />} />
        <Route path="/timetable" element={<StudentTimetablePage />} />
        <Route path="/attendance" element={<StudentAttendancePage />} />
        <Route path="/homework" element={<StudentHomeworkPage />} />
        <Route path="/exams" element={<StudentExamsPage />} />
        <Route path="/fees" element={<StudentFeesView />} />
        <Route path="/leave" element={<StudentLeavePage />} />
        <Route path="/messages" element={<ParentMessagesPage />} />
        <Route path="/grievance" element={<ParentGrievancePage />} />
        <Route path="/transport" element={<StudentTransportPage />} />
        <Route path="/id-card" element={<StudentProfilePage />} />
        <Route path="/profile" element={<StudentProfilePage />} />
        <Route path="/certificates" element={<StudentCertificatesPage />} />
        <Route path="/library" element={<StudentPlaceholderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  const [auth, setAuth] = useState(() => getStoredParentAuth());

  const handleLogout = () => {
    clearParentAuth();
    setAuth(null);
  };

  return (
    <BrowserRouter>
      {!auth?.token ? (
        <Routes>
          <Route path="/login" element={<LoginPage onLoginSuccess={setAuth} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <ParentPortalProvider auth={auth} onLogout={handleLogout}>
          <ParentAuthenticatedShell />
        </ParentPortalProvider>
      )}
    </BrowserRouter>
  );
}

export default App;
