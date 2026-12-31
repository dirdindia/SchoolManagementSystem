import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { StudentPortalProvider } from './context/StudentPortalContext';
import { getStoredStudentAuth, clearStudentAuth } from './services/api';

import { LoginPage } from './pages/LoginPage';
import { StudentHomeView } from './pages/StudentHomeView';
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
import { StudentClubsPage } from './pages/StudentClubsPage';
import { StudentPlaceholderPage } from './pages/StudentPlaceholderPage';

export function App() {
  const [auth, setAuth] = useState(() => getStoredStudentAuth());

  const handleLogout = () => {
    clearStudentAuth();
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
        <StudentPortalProvider auth={auth} onLogout={handleLogout}>
          <Layout>
            <Routes>
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/" element={<StudentHomeView />} />
              <Route path="/notices" element={<StudentNoticesPage />} />
              <Route path="/timetable" element={<StudentTimetablePage />} />
              <Route path="/attendance" element={<StudentAttendancePage />} />
              <Route path="/homework" element={<StudentHomeworkPage />} />
              <Route path="/exams" element={<StudentExamsPage />} />
              <Route path="/fees" element={<StudentFeesView />} />
              <Route path="/leave" element={<StudentLeavePage />} />
              <Route path="/transport" element={<StudentTransportPage />} />
              <Route path="/id-card" element={<StudentProfilePage />} />
              <Route path="/profile" element={<StudentProfilePage />} />
              <Route path="/certificates" element={<StudentCertificatesPage />} />
              <Route path="/lms" element={<StudentPlaceholderPage />} />
              <Route path="/library" element={<StudentPlaceholderPage />} />
              <Route path="/clubs" element={<StudentClubsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </StudentPortalProvider>
      )}
    </BrowserRouter>
  );
}

export default App;
