import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UserPlus, KeyRound, ShieldCheck, Search, Eye, RefreshCw, Copy,
  CheckCircle2, Lock, Unlock, Building2, Sparkles, EyeOff, Users,
  Briefcase, Minus, Plus, Save, ClipboardList, Calendar, Award,
  XCircle, ChevronLeft, ChevronRight, Video, MapPin, ExternalLink
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { PANEL_ROLE_CATALOG, ROLE_CATALOG_MAP, generateTempPassword } from '../data/staffRoles';
import {
  fetchStaffList,
  createStaffAccount,
  updateStaffAccount,
  resetStaffAccountPassword
} from '../services/staffApi';
import { fetchAllOpenings, saveRoleOpening } from '../services/openingsApi';
import {
  fetchApplications,
  updateApplicationStage,
  approveApplicationAndIssueLogin
} from '../services/applicationsApi';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';

export function StaffManagementPage({ initialTab = 'directory' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { showAlert, confirmAction } = useAlertConfirm();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [issuedCredentialSlip, setIssuedCredentialSlip] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showPassword, setShowPassword] = useState(true);

  // Server-Side Paginated Staff Directory State
  const [staffRows, setStaffRows] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(8);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1, hasNext: false, hasPrev: false });
  const [stats, setStats] = useState({ totalAll: 0, activeCount: 0, teacherCount: 0, deptStaffCount: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');

  // Job Openings State
  const [jobOpenings, setJobOpenings] = useState([]);
  const [openingsLoading, setOpeningsLoading] = useState(false);
  const [savingRole, setSavingRole] = useState('');
  const [openingFilter, setOpeningFilter] = useState('All');

  // Candidate Applications State
  const [applications, setApplications] = useState([]);
  const [appCounts, setAppCounts] = useState({
    Pending: 0, 'Interview Scheduled': 0, 'Mock Test / Evaluation': 0, Approved: 0, Rejected: 0
  });
  const [appsLoading, setAppsLoading] = useState(false);
  const [appStatusFilter, setAppStatusFilter] = useState('All');
  const [stageModalApp, setStageModalApp] = useState(null);
  const [stageForm, setStageForm] = useState({
    status: 'Interview Scheduled',
    interviewType: 'Online',
    meetingLink: '',
    interviewVenue: 'Main Campus • Academic Block A, Room 102',
    interviewDate: '',
    interviewMode: 'Online Video',
    mockTestScore: '',
    interviewerRemarks: ''
  });
  const [approveModalApp, setApproveModalApp] = useState(null);
  const [approveForm, setApproveForm] = useState({
    fullName: '', phone: '', qualification: '', experience: '', assignedDept: '',
    assignedDesignation: '', assignedSubject: '', assignedClasses: '', salaryGross: '',
    joiningDate: '', policeVerified: 'Verified', pocso: 'Certified', empCode: '',
    officialEmail: '', password: '', mockTestScore: '', interviewerRemarks: '', decrementOpening: true
  });
  const [submitting, setSubmitting] = useState(false);

  // Direct Hire Form State
  const [hireForm, setHireForm] = useState({
    role: 'teacher', name: '', dept: 'Science', designation: '', subject: '',
    classes: '9-A, 10-B', qualification: 'M.Sc, B.Ed • CTET Qualified',
    experience: '5 Years', phone: '', email: '', salaryGross: '₹68,000',
    policeVerified: 'Verified', pocso: 'Certified',
    tempPassword: generateTempPassword(), forceReset: true
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['directory', 'requests', 'hire', 'openings', 'credentials'].includes(tabParam)) {
      setActiveTab(tabParam);
    } else if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [location.search, initialTab]);

  // Load Server-Side Paginated Staff
  const loadStaff = async (targetPage = page, targetLimit = limit) => {
    setStaffLoading(true);
    try {
      const res = await fetchStaffList({
        page: targetPage,
        limit: targetLimit,
        search: searchQuery,
        category: categoryFilter,
        role: roleFilter
      });
      setStaffRows(res.data || []);
      if (res.pagination) setPagination(res.pagination);
      if (res.stats) setStats(res.stats);
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setStaffLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStaff(page, limit);
    }, 200);
    return () => clearTimeout(timer);
  }, [page, limit, searchQuery, categoryFilter, roleFilter]);

  const loadOpenings = async () => {
    setOpeningsLoading(true);
    try {
      const rows = await fetchAllOpenings();
      setJobOpenings(rows || []);
    } catch {
      // Ignore if offline
    } finally {
      setOpeningsLoading(false);
    }
  };

  const loadApplications = async () => {
    setAppsLoading(true);
    try {
      const res = await fetchApplications('All');
      setApplications(res.data || []);
      if (res.counts) setAppCounts(res.counts);
    } catch {
      // Ignore if offline
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    loadOpenings();
    loadApplications();
  }, []);

  const selectedPanelMeta = ROLE_CATALOG_MAP[hireForm.role] || PANEL_ROLE_CATALOG[0];
  const isTeachingRole = hireForm.role === 'teacher';

  const handleRoleSelect = (newRole) => {
    const meta = ROLE_CATALOG_MAP[newRole] || PANEL_ROLE_CATALOG[0];
    setHireForm((prev) => ({
      ...prev,
      role: newRole,
      dept: newRole === 'teacher' ? 'Science' : meta.defaultDept
    }));
  };

  const handleDirectHireSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createStaffAccount({
        role: hireForm.role,
        name: hireForm.name.trim(),
        dept: hireForm.dept.trim(),
        designation: isTeachingRole ? `${hireForm.subject} Faculty` : hireForm.designation.trim(),
        subject: isTeachingRole ? hireForm.subject.trim() : '',
        classes: isTeachingRole ? hireForm.classes.trim() : '',
        qualification: hireForm.qualification.trim(),
        experience: hireForm.experience.trim(),
        phone: hireForm.phone.trim(),
        email: hireForm.email.trim(),
        password: hireForm.tempPassword,
        salaryGross: hireForm.salaryGross.trim(),
        policeVerified: hireForm.policeVerified,
        pocso: hireForm.pocso,
        forceReset: hireForm.forceReset
      });

      const created = res.data;
      setIssuedCredentialSlip({
        empId: created.empCode,
        name: created.name,
        role: created.role,
        panelName: selectedPanelMeta.panelName,
        email: created.email,
        tempPassword: hireForm.tempPassword
      });

      setHireForm({
        role: 'teacher', name: '', dept: 'Science', designation: '', subject: '',
        classes: '9-A, 10-B', qualification: 'M.Sc, B.Ed • CTET Qualified',
        experience: '5 Years', phone: '', email: '', salaryGross: '₹68,000',
        policeVerified: 'Verified', pocso: 'Certified',
        tempPassword: generateTempPassword(), forceReset: true
      });

      showAlert(res.message, 'success');
      setPage(1);
      await loadStaff(1, limit);
      setActiveTab('directory');
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (staff) => {
    const newPass = generateTempPassword();
    const ok = await confirmAction({
      title: 'Reset Panel Login Password',
      message: `Issue a fresh temporary password (${newPass}) for ${staff.name} (${staff.email})?`,
      confirmText: 'Reset Password',
      cancelText: 'Cancel',
      variant: 'warning'
    });
    if (!ok) return;

    try {
      await resetStaffAccountPassword(staff._id, newPass);
      const panelMeta = ROLE_CATALOG_MAP[staff.role] || PANEL_ROLE_CATALOG[0];
      setIssuedCredentialSlip({
        empId: staff.empCode,
        name: staff.name,
        role: staff.role,
        panelName: panelMeta.panelName,
        email: staff.email,
        tempPassword: newPass
      });
      await loadStaff(page, limit);
      showAlert(`Password reset for ${staff.name}.`, 'success');
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  const handleToggleActive = async (staff) => {
    const nextActive = !staff.isActive;
    const ok = await confirmAction({
      title: `${nextActive ? 'Restore' : 'Suspend'} Panel Access`,
      message: `${nextActive ? 'Restore' : 'Lock'} login access for ${staff.name} (${staff.email})?`,
      confirmText: nextActive ? 'Restore' : 'Suspend',
      cancelText: 'Cancel',
      variant: nextActive ? 'info' : 'danger'
    });
    if (!ok) return;

    try {
      await updateStaffAccount(staff._id, { isActive: nextActive });
      await loadStaff(page, limit);
      showAlert(`${staff.name} access is now ${nextActive ? 'Active' : 'Suspended'}.`, nextActive ? 'success' : 'warning');
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  const handleCopyCredentials = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showAlert('Credentials copied to clipboard.', 'success');
    } catch {
      showAlert(text, 'info');
    }
  };

  const handleToggleOpening = async (item) => {
    const nextOpen = !item.isOpen;
    const nextCount = nextOpen ? Math.max(1, item.openingsCount || 1) : 0;
    setSavingRole(item.role);
    try {
      const res = await saveRoleOpening(item.role, { isOpen: nextOpen, openingsCount: nextCount });
      setJobOpenings((prev) => prev.map((r) => (r.role === item.role ? res.data : r)));
      showAlert(res.message, nextOpen ? 'success' : 'info');
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSavingRole('');
    }
  };

  const handleSaveOpening = async (item) => {
    setSavingRole(item.role);
    try {
      const nextCount = Math.max(0, Number(item.openingsCount) || 0);
      const res = await saveRoleOpening(item.role, {
        isOpen: nextCount > 0 ? Boolean(item.isOpen) : false,
        openingsCount: nextCount,
        title: item.title,
        qualification: item.qualification,
        experience: item.experience,
        department: item.department,
        urgent: Boolean(item.urgent)
      });
      setJobOpenings((prev) => prev.map((r) => (r.role === item.role ? res.data : r)));
      showAlert(`Saved ${item.shortTitle} opening details.`, 'success');
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSavingRole('');
    }
  };

  const openStageModal = (app) => {
    const defaultLink = `https://meet.jit.si/gurukul-interview-${app.applicationId.toLowerCase()}`;
    const type = app.interviewType || 'Online';
    const nextStage =
      app.status === 'Pending'
        ? 'Interview Scheduled'
        : app.status === 'Interview Scheduled'
          ? 'Mock Test / Evaluation'
          : app.status;
    setStageModalApp(app);
    setStageForm({
      status: nextStage,
      interviewType: type,
      meetingLink: app.meetingLink || defaultLink,
      interviewVenue: app.interviewVenue || 'Main Campus • Academic Block A, Room 102',
      interviewDate: app.interviewDate || 'Tomorrow, 11:00 AM',
      interviewMode: app.interviewMode || (type === 'Online' ? 'Online Video' : 'In-Person Demo'),
      mockTestScore: app.mockTestScore ?? '',
      interviewerRemarks: app.interviewerRemarks || ''
    });
  };

  const handleSaveStage = async (e) => {
    e.preventDefault();
    if (!stageModalApp) return;
    setSubmitting(true);
    try {
      const res = await updateApplicationStage(stageModalApp._id, {
        status: stageForm.status,
        interviewType: stageForm.interviewType,
        meetingLink: stageForm.interviewType === 'Online' ? stageForm.meetingLink.trim() : '',
        interviewVenue: stageForm.interviewType === 'Offline' ? stageForm.interviewVenue.trim() : '',
        interviewDate: stageForm.interviewDate.trim(),
        interviewMode: stageForm.interviewMode,
        mockTestScore: stageForm.mockTestScore === '' ? null : Number(stageForm.mockTestScore),
        interviewerRemarks: stageForm.interviewerRemarks.trim()
      });
      showAlert(res.message, 'success');
      setStageModalApp(null);
      await loadApplications();
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const openApproveModal = (app) => {
    const isTeacher = app.role === 'teacher';
    const meta = ROLE_CATALOG_MAP[app.role] || PANEL_ROLE_CATALOG[0];
    setApproveModalApp(app);
    setApproveForm({
      fullName: app.fullName || '',
      phone: app.phone || '',
      qualification: app.qualification || '',
      experience: app.experience || '2 - 5 Years',
      assignedDept: isTeacher ? 'Science' : (app.department || meta.defaultDept),
      assignedDesignation: isTeacher ? `${app.specialization || 'Subject'} Faculty` : (app.roleTitle || meta.shortPanel),
      assignedSubject: app.specialization || '',
      assignedClasses: isTeacher ? '9-A, 10-B' : '',
      salaryGross: isTeacher ? '₹68,000' : '₹58,000',
      joiningDate: new Date().toISOString().slice(0, 10),
      policeVerified: 'Verified',
      pocso: 'Certified',
      empCode: `EMP-0${401 + stats.totalAll}`,
      officialEmail: app.email,
      password: generateTempPassword(),
      mockTestScore: app.mockTestScore ?? '',
      interviewerRemarks: app.interviewerRemarks || 'Cleared interview & mock evaluation.',
      decrementOpening: true
    });
  };

  const handleApproveApplicant = async (e) => {
    e.preventDefault();
    if (!approveModalApp) return;
    setSubmitting(true);
    try {
      const isTeacher = approveModalApp.role === 'teacher';
      const res = await approveApplicationAndIssueLogin(approveModalApp._id, {
        fullName: approveForm.fullName.trim(),
        phone: approveForm.phone.trim(),
        qualification: approveForm.qualification.trim(),
        experience: approveForm.experience.trim(),
        assignedDept: approveForm.assignedDept.trim(),
        assignedDesignation: approveForm.assignedDesignation.trim(),
        assignedSubject: isTeacher ? approveForm.assignedSubject.trim() : '',
        assignedClasses: isTeacher ? approveForm.assignedClasses.trim() : '',
        salaryGross: approveForm.salaryGross.trim(),
        joiningDate: approveForm.joiningDate,
        policeVerified: approveForm.policeVerified,
        pocso: approveForm.pocso,
        empCode: approveForm.empCode.trim(),
        officialEmail: approveForm.officialEmail.trim(),
        password: approveForm.password,
        mockTestScore: approveForm.mockTestScore === '' ? null : Number(approveForm.mockTestScore),
        interviewerRemarks: approveForm.interviewerRemarks.trim(),
        decrementOpening: Boolean(approveForm.decrementOpening)
      });

      const creds = res.data.credentials;
      const meta = ROLE_CATALOG_MAP[creds.role] || PANEL_ROLE_CATALOG[0];
      setIssuedCredentialSlip({
        empId: creds.empCode,
        name: approveForm.fullName.trim(),
        role: creds.role,
        panelName: meta.panelName,
        email: creds.email,
        tempPassword: approveForm.password
      });

      setApproveModalApp(null);
      showAlert(res.message, 'success');
      await Promise.all([loadApplications(), loadOpenings(), loadStaff(1, limit)]);
      setPage(1);
    } catch (err) {
      showAlert(err.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectApp = async (app) => {
    const ok = await confirmAction({
      title: 'Reject Candidate',
      message: `Reject application ${app.applicationId} (${app.fullName})?`,
      confirmText: 'Reject',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;
    try {
      const res = await updateApplicationStage(app._id, { status: 'Rejected' });
      showAlert(res.message, 'warning');
      await loadApplications();
    } catch (err) {
      showAlert(err.message, 'danger');
    }
  };

  const queueCount = (appCounts.Pending || 0) + (appCounts['Interview Scheduled'] || 0) + (appCounts['Mock Test / Evaluation'] || 0);
  const startEntry = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endEntry = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="space-y-6">
      {/* Studio Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] p-6 sm:p-7 text-white shadow-xl shadow-teal-950/15"
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-400/15 border border-teal-400/25 text-teal-200 text-[11px] font-bold uppercase tracking-wider">
              <KeyRound className="w-3.5 h-3.5" /> Dynamic Staff &amp; Recruitment Studio
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold tracking-tight">
              Staff Directory, Hiring &amp; Multi-Panel Credentials
            </h1>
            <p className="text-xs sm:text-[13px] text-teal-100/80">
              Live MongoDB directory with server-side pagination, candidate mock-test approvals, and instant staff login provisioning.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-white/8 border border-white/12">
              <span className="text-[10px] uppercase tracking-wider text-teal-200/80 font-bold block">Total Staff</span>
              <span className="text-xl font-display font-extrabold">{stats.totalAll}</span>
              <span className="text-[11px] text-emerald-300 block">{stats.activeCount} Active</span>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white/8 border border-white/12">
              <span className="text-[10px] uppercase tracking-wider text-teal-200/80 font-bold block">Teachers</span>
              <span className="text-xl font-display font-extrabold">{stats.teacherCount}</span>
              <span className="text-[11px] text-teal-200/80 block">Faculty</span>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white/8 border border-white/12">
              <span className="text-[10px] uppercase tracking-wider text-teal-200/80 font-bold block">Dept Staff</span>
              <span className="text-xl font-display font-extrabold">{stats.deptStaffCount}</span>
              <span className="text-[11px] text-orange-300 block">Operations</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'directory', label: `All Staff (${stats.totalAll})`, icon: Users },
              { id: 'requests', label: `Applicant Requests (${queueCount} Queue)`, icon: ClipboardList },
              { id: 'hire', label: 'Direct Hire & Credentials', icon: UserPlus },
              { id: 'openings', label: `Job Openings (${jobOpenings.filter((o) => o.isOpen && o.openingsCount > 0).length} Active)`, icon: Briefcase },
              { id: 'credentials', label: '13 Panels Access', icon: ShieldCheck }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                    activeTab === tab.id
                      ? 'bg-teal-500 text-[#06201D] shadow-md'
                      : 'bg-white/8 text-teal-100 hover:bg-white/15 border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setActiveTab('hire')}
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" /> + New Hire &amp; Login
          </button>
        </div>
      </motion.div>

      {/* Generated Credentials Slip */}
      {issuedCredentialSlip && (
        <div className="rounded-[24px] bg-gradient-to-r from-teal-50 via-emerald-50 to-amber-50 border border-teal-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="font-display font-extrabold text-stone-900 text-sm">
              Login Ready — {issuedCredentialSlip.name} ({issuedCredentialSlip.empId})
            </div>
            <div className="text-stone-600 flex flex-wrap gap-x-4 gap-y-1">
              <span><strong>Panel:</strong> {issuedCredentialSlip.panelName}</span>
              <span><strong>Email:</strong> <code className="px-1.5 py-0.5 rounded bg-white border text-teal-900 font-bold">{issuedCredentialSlip.email}</code></span>
              <span><strong>Password:</strong> <code className="px-1.5 py-0.5 rounded bg-white border text-orange-700 font-bold">{issuedCredentialSlip.tempPassword}</code></span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleCopyCredentials(`Emp ID: ${issuedCredentialSlip.empId}\nEmail: ${issuedCredentialSlip.email}\nPassword: ${issuedCredentialSlip.tempPassword}`)}
              className="px-3.5 py-2 rounded-xl bg-[#0F2A26] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5 text-teal-300" /> Copy Login
            </button>
            <button onClick={() => setIssuedCredentialSlip(null)} className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: SERVER-SIDE PAGINATED STAFF DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="bento-card p-6 rounded-[26px] space-y-5">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Teaching Faculty', 'Non-Teaching & Ops', 'Leadership'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setCategoryFilter(cat); setPage(1); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    categoryFilter === cat
                      ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  placeholder="Search name, EMP ID, email..."
                  className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs w-52 focus:outline-none focus:bg-white focus:border-teal-500"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
                className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-700"
              >
                <option value="All">All Roles</option>
                {PANEL_ROLE_CATALOG.map((p) => (
                  <option key={p.role} value={p.role}>{p.shortPanel}</option>
                ))}
              </select>

              <button
                onClick={() => loadStaff(page, limit)}
                className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
                title="Refresh Directory"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${staffLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {staffLoading && staffRows.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-500 font-semibold">Loading staff directory...</div>
          ) : staffRows.length === 0 ? (
            <div className="py-12 rounded-2xl bg-stone-50 border border-stone-200/80 text-center space-y-3">
              <Users className="w-8 h-8 text-stone-300 mx-auto" />
              <div className="text-sm font-bold text-stone-900">No Staff Records Found</div>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Direct hire a staff member or approve an applicant request — records saved in MongoDB appear here with pagination.
              </p>
              <button
                onClick={() => setActiveTab('hire')}
                className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5 text-teal-300" /> + Hire First Staff
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Staff Member</th>
                    <th className="py-3 px-4">Role &amp; Dept</th>
                    <th className="py-3 px-4">Login Email &amp; Panel</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {staffRows.map((staff) => {
                    const panel = ROLE_CATALOG_MAP[staff.role] || PANEL_ROLE_CATALOG[0];
                    return (
                      <tr key={staff._id} className="hover:bg-teal-50/30 transition-colors">
                        <td className="py-3.5 px-4 flex items-center gap-3">
                          <img src={staff.avatar || DEFAULT_AVATAR} alt={staff.name} className="w-9 h-9 rounded-full object-cover border border-stone-200" />
                          <div>
                            <div className="font-bold text-stone-900">{staff.name}</div>
                            <div className="text-[11px] text-stone-500">{staff.empCode} • {staff.phone}</div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-stone-800">{staff.designation || staff.subject || panel.shortPanel}</div>
                          <div className="text-[11px] text-stone-500">{staff.dept}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${panel.badge}`}>
                            {panel.shortPanel}
                          </span>
                          <div className="text-[11px] text-stone-600 mt-1">{staff.email}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            staff.isActive ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                            {staff.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleResetPassword(staff)}
                              className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold inline-flex items-center gap-1"
                            >
                              <RefreshCw className="w-3 h-3" /> Reset Pass
                            </button>
                            <button
                              onClick={() => handleToggleActive(staff)}
                              className="p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200"
                              title={staff.isActive ? 'Suspend Access' : 'Restore Access'}
                            >
                              {staff.isActive ? <Lock className="w-3.5 h-3.5 text-rose-600" /> : <Unlock className="w-3.5 h-3.5 text-teal-700" />}
                            </button>
                            <button
                              onClick={() => setSelectedStaff(staff)}
                              className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-[#0F2A26] text-teal-800 hover:text-white font-semibold inline-flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Server-Side Pagination Controls */}
          <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-stone-500">
              Showing <strong className="text-stone-900">{startEntry}–{endEntry}</strong> of <strong className="text-stone-900">{pagination.total}</strong> staff (Page {pagination.page} of {pagination.totalPages})
            </div>

            <div className="flex items-center gap-2">
              <select
                value={limit}
                onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                className="px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-700"
              >
                <option value={8}>8 / page</option>
                <option value={15}>15 / page</option>
                <option value={25}>25 / page</option>
              </select>

              <button
                disabled={!pagination.hasPrev || staffLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-800 font-bold flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={!pagination.hasNext || staffLoading}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] disabled:opacity-40 text-white font-bold flex items-center gap-1"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPLICANT REQUESTS, INTERVIEW, MOCK TEST & APPROVAL */}
      {activeTab === 'requests' && (
        <div className="bento-card p-6 rounded-[26px] space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-teal-700" /> Candidate Requests, Interviews &amp; Mock Test Approvals
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Applications arrive as Pending. Conduct interview / mock test, then Approve with complete HR details to create their login account.
              </p>
            </div>
            <button
              onClick={loadApplications}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${appsLoading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Pending', 'Interview Scheduled', 'Mock Test / Evaluation', 'Approved', 'Rejected'].map((st) => (
              <button
                key={st}
                onClick={() => setAppStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                  appStatusFilter === st
                    ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {st === 'All' ? `All (${applications.length})` : `${st} (${appCounts[st] || 0})`}
              </button>
            ))}
          </div>

          {applications.filter((a) => appStatusFilter === 'All' || a.status === appStatusFilter).length === 0 ? (
            <div className="py-12 rounded-2xl bg-stone-50 border border-stone-200/80 text-center space-y-2">
              <ClipboardList className="w-8 h-8 text-stone-300 mx-auto" />
              <div className="text-sm font-bold text-stone-800">No applications in "{appStatusFilter}"</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {applications
                .filter((a) => appStatusFilter === 'All' || a.status === appStatusFilter)
                .map((app) => {
                  const statusTone =
                    app.status === 'Approved' ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : app.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : app.status === 'Mock Test / Evaluation' ? 'bg-purple-50 text-purple-800 border-purple-200'
                          : app.status === 'Interview Scheduled' ? 'bg-sky-50 text-sky-800 border-sky-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200';
                  const panelMeta = ROLE_CATALOG_MAP[app.role] || PANEL_ROLE_CATALOG[0];

                  return (
                    <div key={app._id} className="p-5 rounded-[22px] border border-stone-200/85 bg-white space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span className="text-[11px] font-mono font-bold text-stone-500">{app.applicationId}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${panelMeta.badge}`}>
                                {app.roleTitle}
                              </span>
                            </div>
                            <h3 className="text-sm font-display font-extrabold text-stone-900">{app.fullName}</h3>
                            <p className="text-[11px] text-stone-500">{app.department} • {app.qualification}</p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${statusTone}`}>
                            {app.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] bg-stone-50 p-3 rounded-xl border border-stone-200/70">
                          <div><span className="text-stone-400 block">Email</span><strong className="text-stone-800 break-all">{app.email}</strong></div>
                          <div><span className="text-stone-400 block">Phone</span><strong className="text-stone-800">{app.phone}</strong></div>
                          <div><span className="text-stone-400 block">Experience</span><strong className="text-stone-800">{app.experience}</strong></div>
                          <div><span className="text-stone-400 block">Subject / Notice</span><strong className="text-stone-800">{app.specialization || app.noticePeriod}</strong></div>
                        </div>

                        {(app.interviewDate || app.meetingLink || app.interviewVenue || app.mockTestScore !== null || app.interviewerRemarks) && (
                          <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-200/80 text-[11px] space-y-1.5">
                            {app.interviewDate && (
                              <div className="text-teal-900 font-semibold flex items-center justify-between gap-2">
                                <span><Calendar className="w-3 h-3 inline mr-1" /> {app.interviewType || 'Offline'} ({app.interviewMode}): {app.interviewDate}</span>
                              </div>
                            )}
                            {app.interviewType === 'Online' && app.meetingLink && (
                              <a
                                href={app.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px]"
                              >
                                <Video className="w-3 h-3" /> Start 1-to-1 Video Call <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {app.interviewType === 'Offline' && app.interviewVenue && (
                              <div className="text-stone-700 font-medium">
                                <MapPin className="w-3 h-3 inline mr-1 text-orange-600" /> Venue: {app.interviewVenue}
                              </div>
                            )}
                            {app.mockTestScore !== null && app.mockTestScore !== undefined && <div className="text-purple-800 font-bold"><Award className="w-3 h-3 inline mr-1" /> Evaluation Score: {app.mockTestScore} / 100</div>}
                            {app.interviewerRemarks && <div className="text-stone-600">Remarks: {app.interviewerRemarks}</div>}
                          </div>
                        )}

                        {app.status === 'Approved' && app.issuedEmpCode && (
                          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                            <strong className="text-emerald-900 block">Approved: {app.issuedEmpCode}</strong>
                            <span className="text-[11px] text-emerald-800">{app.issuedEmail}</span>
                          </div>
                        )}
                      </div>

                      {app.status !== 'Approved' && (() => {
                        const hasMarks = app.mockTestScore !== null && app.mockTestScore !== undefined;
                        const canApprove = app.status !== 'Pending' && app.status !== 'Rejected' && hasMarks;
                        const stageLabel =
                          app.status === 'Pending'
                            ? '1. Schedule Interview'
                            : !hasMarks
                              ? '2. Enter Interview Marks'
                              : 'Edit Interview / Marks';

                        return (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openStageModal(app)}
                                className="px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold flex items-center gap-1.5"
                              >
                                <Calendar className="w-3.5 h-3.5" /> {stageLabel}
                              </button>
                              {app.status !== 'Rejected' && (
                                <button onClick={() => handleRejectApp(app)} className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200" title="Reject Applicant">
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            <button
                              disabled={!canApprove}
                              onClick={() => openApproveModal(app)}
                              title={!canApprove ? 'Schedule interview and save evaluation marks first' : 'Approve and issue ID & Password'}
                              className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] disabled:bg-stone-200 disabled:text-stone-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                            >
                              <CheckCircle2 className={`w-3.5 h-3.5 ${canApprove ? 'text-teal-300' : 'text-stone-400'}`} />
                              {canApprove ? '3. Approve & Give ID / Pass' : 'Marks Required First'}
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DIRECT HIRE & ISSUE CREDENTIALS */}
      {activeTab === 'hire' && (
        <form onSubmit={handleDirectHireSubmit} className="bento-card p-6 sm:p-8 rounded-[26px] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200/70">
            <div>
              <h2 className="text-lg font-display font-extrabold text-stone-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-teal-700" /> Direct Hire Staff &amp; Generate Login
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">Saves directly to MongoDB User + StaffProfile.</p>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${selectedPanelMeta.badge}`}>
              Target: {selectedPanelMeta.panelName}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {PANEL_ROLE_CATALOG.map((item) => (
              <button
                type="button"
                key={item.role}
                onClick={() => handleRoleSelect(item.role)}
                className={`p-3 rounded-2xl border text-left ${
                  hireForm.role === item.role ? 'bg-[#0F2A26] text-white border-[#0F2A26]' : 'bg-stone-50 text-stone-800 border-stone-200'
                }`}
              >
                <div className="text-xs font-extrabold truncate">{item.shortPanel}</div>
                <div className={`text-[10px] truncate ${hireForm.role === item.role ? 'text-teal-200' : 'text-stone-500'}`}>{item.category}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={hireForm.name}
                onChange={(e) => {
                  const v = e.target.value;
                  const auto = v.trim() ? `${v.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '.')}@gurukul.edu.in` : '';
                  setHireForm((p) => ({ ...p, name: v, email: p.email || auto }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Department *</label>
              <input
                type="text"
                required
                value={hireForm.dept}
                onChange={(e) => setHireForm({ ...hireForm, dept: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>

            {isTeachingRole ? (
              <>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Primary Subject *</label>
                  <input
                    type="text"
                    required
                    value={hireForm.subject}
                    onChange={(e) => setHireForm({ ...hireForm, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Assigned Classes</label>
                  <input
                    type="text"
                    value={hireForm.classes}
                    onChange={(e) => setHireForm({ ...hireForm, classes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="font-semibold text-stone-700 block mb-1.5">Designation *</label>
                <input
                  type="text"
                  required
                  value={hireForm.designation}
                  onChange={(e) => setHireForm({ ...hireForm, designation: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>
            )}

            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Qualification</label>
              <input type="text" value={hireForm.qualification} onChange={(e) => setHireForm({ ...hireForm, qualification: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Experience</label>
              <input type="text" value={hireForm.experience} onChange={(e) => setHireForm({ ...hireForm, experience: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Mobile *</label>
              <input type="tel" required value={hireForm.phone} onChange={(e) => setHireForm({ ...hireForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Monthly Gross Pay</label>
              <input type="text" value={hireForm.salaryGross} onChange={(e) => setHireForm({ ...hireForm, salaryGross: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Official Login Email *</label>
              <input type="email" required value={hireForm.email} onChange={(e) => setHireForm({ ...hireForm, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1.5">Temporary Password *</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={hireForm.tempPassword}
                    onChange={(e) => setHireForm({ ...hireForm, tempPassword: e.target.value })}
                    className="w-full pl-3.5 pr-8 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-mono font-bold"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2.5 top-2.5 text-stone-400">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setHireForm((p) => ({ ...p, tempPassword: generateTempPassword() }))}
                  className="px-3 py-2.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setActiveTab('directory')} className="px-4 py-2.5 rounded-xl bg-stone-100 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={submitting} className="px-5 py-2.5 rounded-xl bg-[#0F2A26] text-white text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-300" /> {submitting ? 'Creating...' : 'Confirm Hire & Create Login'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: CAREER OPENINGS & POSTS */}
      {activeTab === 'openings' && (
        <div className="bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-teal-700" /> Career Openings &amp; Post Visibility
              </h2>
              <p className="text-xs text-stone-500">Only roles marked Open with &ge; 1 post appear on Landing Page Careers.</p>
            </div>
            <div className="flex gap-2">
              {['All', 'Open', 'Closed'].map((flt) => (
                <button
                  key={flt}
                  onClick={() => setOpeningFilter(flt)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    openingFilter === flt ? 'bg-[#0F2A26] text-white border-[#0F2A26]' : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  {flt}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {jobOpenings
              .filter((o) => (openingFilter === 'Open' ? o.isOpen && o.openingsCount > 0 : openingFilter === 'Closed' ? !o.isOpen || o.openingsCount === 0 : true))
              .map((item) => {
                const isActive = Boolean(item.isOpen && item.openingsCount > 0);
                const isBusy = savingRole === item.role;
                return (
                  <div key={item.role} className={`p-5 rounded-[22px] border space-y-3 ${isActive ? 'bg-white border-teal-300' : 'bg-stone-50 border-stone-200'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] text-stone-500 font-semibold">{item.category} • {item.department}</span>
                        <h3 className="text-sm font-display font-extrabold text-stone-900">{item.shortTitle}</h3>
                      </div>
                      <button
                        disabled={isBusy}
                        onClick={() => handleToggleOpening(item)}
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${isActive ? 'bg-teal-600 text-white border-teal-700' : 'bg-stone-200 text-stone-700 border-stone-300'}`}
                      >
                        {isBusy ? 'Saving...' : isActive ? 'OPEN ON SITE' : 'CLOSED'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => setJobOpenings((p) => p.map((r) => (r.role === item.role ? { ...r, title: e.target.value } : r)))}
                        className="sm:col-span-2 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-medium"
                      />
                      <input
                        type="text"
                        value={item.qualification}
                        onChange={(e) => setJobOpenings((p) => p.map((r) => (r.role === item.role ? { ...r, qualification: e.target.value } : r)))}
                        className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                      />
                      <input
                        type="text"
                        value={item.experience}
                        onChange={(e) => setJobOpenings((p) => p.map((r) => (r.role === item.role ? { ...r, experience: e.target.value } : r)))}
                        className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">Posts:</span>
                        <div className="inline-flex items-center border border-stone-200 rounded-xl bg-stone-50">
                          <button type="button" onClick={() => setJobOpenings((p) => p.map((r) => (r.role === item.role ? { ...r, openingsCount: Math.max(0, (r.openingsCount || 0) - 1), isOpen: Math.max(0, (r.openingsCount || 0) - 1) > 0 } : r)))} className="p-1.5"><Minus className="w-3.5 h-3.5" /></button>
                          <span className="px-3 font-extrabold">{item.openingsCount}</span>
                          <button type="button" onClick={() => setJobOpenings((p) => p.map((r) => (r.role === item.role ? { ...r, openingsCount: (r.openingsCount || 0) + 1, isOpen: true } : r)))} className="p-1.5"><Plus className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                      <button onClick={() => handleSaveOpening(item)} disabled={isBusy} className="px-3.5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold flex items-center gap-1">
                        <Save className="w-3.5 h-3.5 text-teal-300" /> Save
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 5: 13 PANELS OVERVIEW */}
      {activeTab === 'credentials' && (
        <div className="bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-teal-700" /> 13 School Panel Roles
              </h2>
              <p className="text-xs text-stone-500">Click Filter Users to inspect staff in that role or Issue Access to onboard directly.</p>
            </div>
            <button onClick={() => navigate('/roles-access')} className="px-3.5 py-2 rounded-xl bg-stone-100 text-xs font-bold">
              RBAC Matrix &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {PANEL_ROLE_CATALOG.map((panel) => (
              <div key={panel.role} className="p-4 rounded-2xl border border-stone-200/85 bg-stone-50/60 flex flex-col justify-between gap-3">
                <div>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border mb-1.5 ${panel.badge}`}>role: {panel.role}</span>
                  <h3 className="text-xs font-display font-extrabold text-stone-900">{panel.panelName}</h3>
                  <p className="text-[11px] text-stone-500">{panel.category}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-stone-200/60 text-[11px]">
                  <button onClick={() => { setRoleFilter(panel.role); setCategoryFilter('All'); setPage(1); setActiveTab('directory'); }} className="font-semibold text-stone-600 hover:text-stone-900">
                    Filter Users &rarr;
                  </button>
                  <button onClick={() => { handleRoleSelect(panel.role); setActiveTab('hire'); }} className="px-2.5 py-1 rounded-lg bg-[#0F2A26] text-white font-bold">
                    + Issue Access
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL A: INTERVIEW / MOCK TEST */}
      {stageModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-xs">
          <form onSubmit={handleSaveStage} className="bg-white rounded-[28px] border border-stone-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-display font-extrabold text-stone-900">Interview &amp; Mock Test Evaluation</h3>
                <p className="text-[11px] text-stone-500">{stageModalApp.fullName} ({stageModalApp.applicationId})</p>
              </div>
              <button type="button" onClick={() => setStageModalApp(null)} className="px-2.5 py-1 rounded-lg bg-stone-100 font-bold">Close</button>
            </div>
            {/* 1-to-1 Online Live vs Offline Campus Toggle */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStageForm((f) => ({
                  ...f,
                  interviewType: 'Online',
                  interviewMode: 'Online Video',
                  meetingLink: f.meetingLink || `https://meet.jit.si/gurukul-interview-${stageModalApp.applicationId.toLowerCase()}`
                }))}
                className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                  stageForm.interviewType === 'Online'
                    ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                    : 'bg-stone-50 text-stone-700 border-stone-200'
                }`}
              >
                <Video className={`w-4 h-4 shrink-0 ${stageForm.interviewType === 'Online' ? 'text-teal-300' : 'text-stone-500'}`} />
                <div>
                  <div className="font-bold text-xs">1-to-1 Online Live</div>
                  <div className={`text-[10px] ${stageForm.interviewType === 'Online' ? 'text-teal-200' : 'text-stone-500'}`}>Video Call Room</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStageForm((f) => ({
                  ...f,
                  interviewType: 'Offline',
                  interviewMode: 'In-Person Demo'
                }))}
                className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                  stageForm.interviewType === 'Offline'
                    ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                    : 'bg-stone-50 text-stone-700 border-stone-200'
                }`}
              >
                <MapPin className={`w-4 h-4 shrink-0 ${stageForm.interviewType === 'Offline' ? 'text-orange-300' : 'text-stone-500'}`} />
                <div>
                  <div className="font-bold text-xs">Offline Campus</div>
                  <div className={`text-[10px] ${stageForm.interviewType === 'Offline' ? 'text-teal-200' : 'text-stone-500'}`}>In-Person Demo / Panel</div>
                </div>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Stage</label>
                <select value={stageForm.status} onChange={(e) => setStageForm({ ...stageForm, status: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <option value="Interview Scheduled">Interview Scheduled</option>
                  <option value="Mock Test / Evaluation">Mock Test / Evaluation</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Session Format</label>
                <select value={stageForm.interviewMode} onChange={(e) => setStageForm({ ...stageForm, interviewMode: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <option>Online Video</option><option>In-Person Demo</option><option>Skill / Mock Test</option><option>Panel Interview</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Date &amp; Time</label>
                <input type="text" value={stageForm.interviewDate} onChange={(e) => setStageForm({ ...stageForm, interviewDate: e.target.value })} placeholder="e.g. Tomorrow, 11:00 AM" className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
              </div>
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Evaluation Score (0-100)</label>
                <input type="number" min={0} max={100} value={stageForm.mockTestScore} onChange={(e) => setStageForm({ ...stageForm, mockTestScore: e.target.value })} placeholder="After interview" className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200" />
              </div>

              {stageForm.interviewType === 'Online' ? (
                <div className="sm:col-span-2">
                  <label className="font-semibold text-stone-700 block mb-1">1-to-1 Video Meeting Link (Google Meet / Jitsi / Zoom)</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      required
                      value={stageForm.meetingLink}
                      onChange={(e) => setStageForm({ ...stageForm, meetingLink: e.target.value })}
                      className="flex-1 px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-medium text-indigo-700"
                    />
                    <button
                      type="button"
                      onClick={() => setStageForm((f) => ({ ...f, meetingLink: `https://meet.jit.si/gurukul-interview-${stageModalApp.applicationId.toLowerCase()}` }))}
                      className="px-3 py-2 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 font-bold shrink-0"
                    >
                      Auto Room
                    </button>
                  </div>
                </div>
              ) : (
                <div className="sm:col-span-2">
                  <label className="font-semibold text-stone-700 block mb-1">Campus Venue / Demo Classroom</label>
                  <input
                    type="text"
                    required
                    value={stageForm.interviewVenue}
                    onChange={(e) => setStageForm({ ...stageForm, interviewVenue: e.target.value })}
                    placeholder="e.g. Main Campus, Block A Room 102"
                    className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="font-semibold text-stone-700 block mb-1">Panel Remarks / Instructions for Candidate</label>
                <textarea rows={2} value={stageForm.interviewerRemarks} onChange={(e) => setStageForm({ ...stageForm, interviewerRemarks: e.target.value })} placeholder="e.g. Please prepare a 10-min topic demo..." className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setStageModalApp(null)} className="px-4 py-2 rounded-xl bg-stone-100 font-bold">Cancel</button>
              <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL B: APPROVE APPLICANT & COMPLETE HR ONBOARDING */}
      {approveModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-xs">
          <form onSubmit={handleApproveApplicant} className="bg-white rounded-[28px] border border-stone-200 shadow-2xl max-w-3xl w-full p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-display font-extrabold text-stone-900">Approve &amp; Complete Staff Onboarding</h3>
                <p className="text-[11px] text-stone-500">Confirm HR details &amp; issue login ID/password for <strong>{approveModalApp.roleTitle}</strong>.</p>
              </div>
              <button type="button" onClick={() => setApproveModalApp(null)} className="px-3 py-1.5 rounded-lg bg-stone-100 font-bold">Close</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div><label className="font-semibold block mb-1">Full Name *</label><input type="text" required value={approveForm.fullName} onChange={(e) => setApproveForm({ ...approveForm, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              <div><label className="font-semibold block mb-1">Mobile *</label><input type="tel" required value={approveForm.phone} onChange={(e) => setApproveForm({ ...approveForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              <div><label className="font-semibold block mb-1">Department</label><input type="text" value={approveForm.assignedDept} onChange={(e) => setApproveForm({ ...approveForm, assignedDept: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              {approveModalApp.role === 'teacher' ? (
                <>
                  <div><label className="font-semibold block mb-1">Subject *</label><input type="text" required value={approveForm.assignedSubject} onChange={(e) => setApproveForm({ ...approveForm, assignedSubject: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
                  <div><label className="font-semibold block mb-1">Assigned Classes</label><input type="text" value={approveForm.assignedClasses} onChange={(e) => setApproveForm({ ...approveForm, assignedClasses: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
                </>
              ) : (
                <div><label className="font-semibold block mb-1">Designation *</label><input type="text" required value={approveForm.assignedDesignation} onChange={(e) => setApproveForm({ ...approveForm, assignedDesignation: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              )}
              <div><label className="font-semibold block mb-1">Qualification</label><input type="text" required value={approveForm.qualification} onChange={(e) => setApproveForm({ ...approveForm, qualification: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              <div><label className="font-semibold block mb-1">Monthly Gross Pay</label><input type="text" required value={approveForm.salaryGross} onChange={(e) => setApproveForm({ ...approveForm, salaryGross: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              <div><label className="font-semibold block mb-1">Joining Date</label><input type="date" value={approveForm.joiningDate} onChange={(e) => setApproveForm({ ...approveForm, joiningDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              <div><label className="font-semibold block mb-1">Police Verification</label><select value={approveForm.policeVerified} onChange={(e) => setApproveForm({ ...approveForm, policeVerified: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"><option>Verified</option><option>Pending (30-Day Grace)</option></select></div>
              <div><label className="font-semibold block mb-1">POCSO</label><select value={approveForm.pocso} onChange={(e) => setApproveForm({ ...approveForm, pocso: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"><option>Certified</option><option>Scheduled This Week</option></select></div>
              <div><label className="font-semibold block mb-1">Interview Marks (0-100) *</label><input type="number" required min={0} max={100} value={approveForm.mockTestScore} onChange={(e) => setApproveForm({ ...approveForm, mockTestScore: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-purple-50 border border-purple-200 font-bold text-purple-900" /></div>
              <div><label className="font-semibold block mb-1">EMP ID *</label><input type="text" required value={approveForm.empCode} onChange={(e) => setApproveForm({ ...approveForm, empCode: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-mono font-bold" /></div>
              <div><label className="font-semibold block mb-1">Login Email *</label><input type="email" required value={approveForm.officialEmail} onChange={(e) => setApproveForm({ ...approveForm, officialEmail: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
              <div>
                <label className="font-semibold block mb-1">Password *</label>
                <div className="flex gap-1">
                  <input type="text" required minLength={6} value={approveForm.password} onChange={(e) => setApproveForm({ ...approveForm, password: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-mono font-bold" />
                  <button type="button" onClick={() => setApproveForm((p) => ({ ...p, password: generateTempPassword() }))} className="px-2.5 rounded-xl bg-teal-50 border border-teal-200"><Sparkles className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="sm:col-span-2 lg:col-span-3"><label className="font-semibold block mb-1">Panel Remarks</label><input type="text" value={approveForm.interviewerRemarks} onChange={(e) => setApproveForm({ ...approveForm, interviewerRemarks: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200" /></div>
            </div>

            <label className="flex items-center gap-2 bg-stone-50 p-3 rounded-xl border border-stone-200 cursor-pointer">
              <input type="checkbox" checked={approveForm.decrementOpening} onChange={(e) => setApproveForm({ ...approveForm, decrementOpening: e.target.checked })} />
              <span>Reduce open post count by 1 (auto-closes if 0)</span>
            </label>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setApproveModalApp(null)} className="px-4 py-2 rounded-xl bg-stone-100 font-bold">Cancel</button>
              <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold">
                {submitting ? 'Creating...' : 'Confirm Hire & Issue Login'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STAFF 360 DOSSIER MODAL (Includes self-updated details!) */}
      {selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-xs">
          <div className="bg-white rounded-[28px] border border-stone-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <span className="font-bold uppercase tracking-wider text-teal-700">Staff 360° Profile &amp; Self-Added Details</span>
              <button onClick={() => setSelectedStaff(null)} className="px-3 py-1 rounded-lg bg-stone-100 font-bold">Close</button>
            </div>

            <div className="flex items-center gap-4">
              <img src={selectedStaff.avatar || DEFAULT_AVATAR} alt={selectedStaff.name} className="w-14 h-14 rounded-2xl object-cover border" />
              <div>
                <h3 className="text-base font-display font-extrabold text-stone-900">{selectedStaff.name}</h3>
                <p className="text-stone-500">{selectedStaff.empCode} • {selectedStaff.designation || selectedStaff.subject}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                  {(ROLE_CATALOG_MAP[selectedStaff.role] || {}).panelName || selectedStaff.role}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 bg-stone-50 p-4 rounded-2xl border border-stone-200/70">
              <div><span className="text-stone-400 block">Email</span><strong>{selectedStaff.email}</strong></div>
              <div><span className="text-stone-400 block">Phone</span><strong>{selectedStaff.phone}</strong></div>
              <div><span className="text-stone-400 block">Department</span><strong>{selectedStaff.dept}</strong></div>
              <div><span className="text-stone-400 block">Salary</span><strong>{selectedStaff.salaryGross}</strong></div>
              <div><span className="text-stone-400 block">Police / POCSO</span><strong>{selectedStaff.policeVerified} / {selectedStaff.pocso}</strong></div>
              <div><span className="text-stone-400 block">Blood Group</span><strong>{selectedStaff.bloodGroup || 'Not added yet'}</strong></div>
              <div><span className="text-stone-400 block">Emergency Contact</span><strong>{selectedStaff.emergencyContact || 'Not added yet'}</strong></div>
              <div><span className="text-stone-400 block">PAN / Bank Last 4</span><strong>{selectedStaff.panNumber || '—'} / {selectedStaff.bankLast4 || '—'}</strong></div>
              <div className="col-span-2"><span className="text-stone-400 block">Address</span><strong>{selectedStaff.address || 'Staff has not updated address yet'}</strong></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
