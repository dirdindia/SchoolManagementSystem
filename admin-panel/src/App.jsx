import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { ScholarDossierDrawer } from './components/ScholarDossierDrawer';
import { TeacherDossierDrawer } from './components/TeacherDossierDrawer';
import { useAlertConfirm } from './context/AlertConfirmContext';
import { FinancialYearProvider } from './context/FinancialYearContext';
import { getStoredAuth, clearStoredAuth } from './services/authApi';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { FeesPayrollPage } from './pages/FeesPayrollPage';
import { AllPanelsExplorerPage } from './pages/AllPanelsExplorerPage';
import { NewAdmissionPage } from './pages/NewAdmissionPage';
import { AllStudentsPage } from './pages/AllStudentsPage';
import { StaffManagementPage } from './pages/StaffManagementPage';
import { MyProfilePage } from './pages/MyProfilePage';
import { SchoolProfilePage } from './pages/SchoolProfilePage';
import { ClassesSubjectsPage } from './pages/ClassesSubjectsPage';
import { FeeSetupPage } from './pages/FeeSetupPage';
import { GradingTemplatesPage } from './pages/GradingTemplatesPage';
import { CalendarHolidaysPage } from './pages/CalendarHolidaysPage';
import { CircularsPage } from './pages/CircularsPage';
import { ComplianceMaintenancePage } from './pages/ComplianceMaintenancePage';
import { AlumniPage } from './pages/AlumniPage';
import { WorkflowsPage } from './pages/WorkflowsPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { RolesPermissionsPage } from './pages/RolesPermissionsPage';
import { DataBackupPage } from './pages/DataBackupPage';

export function App() {
  const { showAlert } = useAlertConfirm();
  const [authSession, setAuthSession] = useState(() => getStoredAuth());
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const handleLogout = () => {
    clearStoredAuth();
    setAuthSession(null);
    showAlert('Signed out safely.', 'info');
  };

  return (
    <BrowserRouter>
      {!authSession ? (
        <Routes>
          <Route path="/login" element={<LoginPage onLoginSuccess={setAuthSession} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <FinancialYearProvider>
          <ScholarDossierDrawer
            selectedStudent={selectedStudent}
            onClose={() => setSelectedStudent(null)}
          />
          <TeacherDossierDrawer
            selectedTeacher={selectedTeacher}
            onClose={() => setSelectedTeacher(null)}
          />

          <AdminLayout authUser={authSession.user} onLogout={handleLogout}>
            <Routes>
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/" element={<DashboardPage onSelectStudent={setSelectedStudent} />} />
              <Route path="/approvals" element={<ApprovalsPage />} />
              <Route path="/fees-payroll" element={<FeesPayrollPage />} />
              <Route path="/all-panels" element={<AllPanelsExplorerPage />} />
              <Route path="/new-admission" element={<NewAdmissionPage />} />
              <Route path="/students" element={<AllStudentsPage onSelectStudent={setSelectedStudent} />} />
              <Route path="/staff" element={<StaffManagementPage onSelectTeacher={setSelectedTeacher} />} />
              <Route path="/onboard-teacher" element={<StaffManagementPage initialTab="hire" onSelectTeacher={setSelectedTeacher} />} />
              <Route path="/teachers" element={<StaffManagementPage initialTab="directory" onSelectTeacher={setSelectedTeacher} />} />
              <Route
                path="/my-profile"
                element={
                  <MyProfilePage
                    onUserNameUpdated={(newName) =>
                      setAuthSession((prev) =>
                        prev ? { ...prev, user: { ...prev.user, name: newName } } : prev
                      )
                    }
                  />
                }
              />
              <Route path="/school-profile" element={<SchoolProfilePage />} />
              <Route path="/classes" element={<ClassesSubjectsPage />} />
              <Route path="/fee-setup" element={<FeeSetupPage />} />
              <Route path="/grading" element={<GradingTemplatesPage />} />
              <Route path="/calendar" element={<CalendarHolidaysPage />} />
              <Route path="/circulars" element={<CircularsPage />} />
              <Route path="/udise" element={<ComplianceMaintenancePage />} />
              <Route path="/maintenance" element={<ComplianceMaintenancePage />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/roles-access" element={<RolesPermissionsPage />} />
              <Route path="/workflows" element={<WorkflowsPage />} />
              <Route path="/data-backup" element={<DataBackupPage />} />
              <Route path="/audit-log" element={<AuditLogPage />} />
              <Route path="*" element={<DashboardPage onSelectStudent={setSelectedStudent} />} />
            </Routes>
          </AdminLayout>
        </FinancialYearProvider>
      )}
    </BrowserRouter>
  );
}

export default App;
