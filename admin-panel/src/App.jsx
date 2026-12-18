import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { ScholarDossierDrawer } from './components/ScholarDossierDrawer';
import { TeacherDossierDrawer } from './components/TeacherDossierDrawer';
import { useAlertConfirm } from './context/AlertConfirmContext';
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
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [feeLedger] = useState([]);
  const [salaryPayouts, setSalaryPayouts] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const handleLogout = () => {
    clearStoredAuth();
    setAuthSession(null);
    showAlert('Signed out safely.', 'info');
  };

  const handleAdmitStudent = (form) => {
    const newId = `GIS-26-${1007 + students.length}`;
    setStudents(prev => [{
      id: newId, name: form.name.trim(), grade: form.grade,
      roll: Math.floor(Math.random() * 25) + 15, house: form.house, gender: form.gender,
      phone: form.phone.trim(), attendance: '100.0%', fees: form.fees, transport: form.transport,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      parent: form.parent.trim(), gpa: 'New', category: form.category
    }, ...prev]);
    showAlert({
      title: 'Admission & Portals Activated',
      message: `${form.name.trim()} admitted (${newId}). Student Portal ID: ${newId} & Parent Portal linked to ${form.phone.trim() || 'Guardian Mobile'} activated.`,
      type: 'success'
    });
  };

  const handleOnboardTeacher = (form) => {
    const newEmpId = `EMP-0${206 + teachers.length}`;
    setTeachers(prev => [{
      id: newEmpId, name: form.name.trim(), dept: form.dept, subject: form.subject.trim(),
      classes: form.classes.trim(), qualification: form.qualification.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || `${form.name.trim().toLowerCase().replace(/\s+/g, '.')}@gurukul.edu.in`,
      experience: form.experience.trim(), workload: '18 / 35 Periods', rating: 'New Hire',
      checkIn: 'Portal Active', policeVerified: form.policeVerified, pocso: form.pocso, status: 'Available',
      avatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=150&q=80'
    }, ...prev]);
    showAlert({
      title: 'Faculty Onboarded',
      message: `Generated ${newEmpId} for ${form.name.trim()} & activated Teacher Panel login.`,
      type: 'success'
    });
  };

  const handleReleaseSalary = (emp) => {
    setSalaryPayouts(prev =>
      prev.map(p => (p.empId === emp.empId ? { ...p, status: 'Paid', utr: 'NEFT/HDFC/8841299', date: 'Released Just Now' } : p))
    );
    showAlert({
      title: 'NEFT Payout Disbursed',
      message: `Released ${emp.netPay} to ${emp.name}. Payslip sent & logged in Audit Trail.`,
      type: 'success'
    });
  };

  return (
    <BrowserRouter>
      {!authSession ? (
        <Routes>
          <Route path="/login" element={<LoginPage onLoginSuccess={setAuthSession} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <>
          <ScholarDossierDrawer
            selectedStudent={selectedStudent}
            onClose={() => setSelectedStudent(null)}
            feeLedger={feeLedger}
          />
          <TeacherDossierDrawer
            selectedTeacher={selectedTeacher}
            onClose={() => setSelectedTeacher(null)}
          />

          <AdminLayout authUser={authSession.user} onLogout={handleLogout}>
            <Routes>
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route
                path="/"
                element={
                  <DashboardPage
                    students={students}
                    teachers={teachers}
                    feeLedger={feeLedger}
                    salaryPayouts={salaryPayouts}
                    onSelectStudent={setSelectedStudent}
                  />
                }
              />
              <Route path="/approvals" element={<ApprovalsPage />} />
              <Route path="/fees-payroll" element={<FeesPayrollPage feeLedger={feeLedger} salaryPayouts={salaryPayouts} onReleaseSalary={handleReleaseSalary} />} />
              <Route path="/all-panels" element={<AllPanelsExplorerPage teachers={teachers} />} />
              <Route path="/new-admission" element={<NewAdmissionPage onAdmitStudent={handleAdmitStudent} />} />
              <Route path="/students" element={<AllStudentsPage students={students} onSelectStudent={setSelectedStudent} />} />
              <Route path="/staff" element={<StaffManagementPage />} />
              <Route path="/onboard-teacher" element={<StaffManagementPage initialTab="hire" />} />
              <Route path="/teachers" element={<StaffManagementPage initialTab="directory" />} />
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
              <Route
                path="*"
                element={
                  <DashboardPage
                    students={students}
                    teachers={teachers}
                    feeLedger={feeLedger}
                    salaryPayouts={salaryPayouts}
                    onSelectStudent={setSelectedStudent}
                  />
                }
              />
            </Routes>
          </AdminLayout>
        </>
      )}
    </BrowserRouter>
  );
}

export default App;
