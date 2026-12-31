import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { StaffPortalProvider } from './context/StaffPortalContext';
import { getStoredStaffAuth, clearStaffAuth } from './services/api';

import { LoginPage } from './pages/LoginPage';
import { TeacherDashboardView } from './pages/TeacherDashboardView';
import { TeacherNoticesPage } from './pages/TeacherNoticesPage';
import { TeacherTimetablePage } from './pages/TeacherTimetablePage';
import { TeacherAttendanceView } from './pages/TeacherAttendanceView';
import { TeacherHomeworkView } from './pages/TeacherHomeworkView';
import { TeacherLeaveApprovalsView, TeacherStudentsDirectoryView } from './pages/TeacherClassDeskView';
import { TeacherMyLeavesView } from './pages/TeacherSelfServiceView';
import { TeacherProfilePage } from './pages/TeacherProfilePage';
import { TeacherSalaryPage } from './pages/TeacherSalaryPage';
import { TeacherHousesClubsPage } from './pages/TeacherHousesClubsPage';
import { TeacherParentMessagesPage } from './pages/TeacherParentMessagesPage';
import { TeacherGradebookPage } from './pages/TeacherGradebookPage';
import { TeacherPlaceholderPage } from './pages/TeacherPlaceholderPage';

export function App() {
  const [auth, setAuth] = useState(() => getStoredStaffAuth());

  const handleLogout = () => {
    clearStaffAuth();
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
        <StaffPortalProvider auth={auth} onLogout={handleLogout}>
          <Layout>
            <Routes>
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/" element={<TeacherDashboardView />} />
              <Route path="/notices" element={<TeacherNoticesPage />} />
              <Route path="/timetable" element={<TeacherTimetablePage />} />
              <Route path="/attendance" element={<TeacherAttendanceView />} />
              <Route path="/homework" element={<TeacherHomeworkView />} />
              <Route path="/class-teacher" element={<TeacherLeaveApprovalsView />} />
              <Route path="/parent-messages" element={<TeacherParentMessagesPage />} />
              <Route path="/students" element={<TeacherStudentsDirectoryView />} />
              <Route path="/my-leaves" element={<TeacherMyLeavesView />} />
              <Route path="/salary" element={<TeacherSalaryPage />} />
              <Route path="/profile" element={<TeacherProfilePage />} />
              <Route path="/gradebook" element={<TeacherGradebookPage />} />
              <Route path="/lms" element={<TeacherPlaceholderPage />} />
              <Route path="/houses" element={<TeacherHousesClubsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </StaffPortalProvider>
      )}
    </BrowserRouter>
  );
}

export default App;
