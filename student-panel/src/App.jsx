import React, { useEffect, useRef, useState } from 'react';
import {
  Award, Bell, Bus, Calendar, CheckCircle2, ChevronLeft, ChevronRight,
  Clock, FileText, Home, IndianRupee, Send, Sparkles
} from 'lucide-react';
import { PanelLayout, ModulePlaceholderCard } from './components/PanelLayout';
import { studentMenuGroups } from './menuConfig';
import { getStoredStudentAuth, clearStudentAuth } from './services/api';
import {
  fetchStudentAcademics,
  fetchStudentFees,
  fetchStudentGrading,
  fetchStudentLeaves,
  fetchStudentNotices,
  fetchStudentNotifications,
  fetchStudentProfile,
  markAllStudentNotificationsRead,
  markStudentNotificationRead,
  submitStudentLeave
} from './services/studentPortalApi';
import { LoginPage } from './pages/LoginPage';
import { StudentHomeView } from './pages/StudentHomeView';
import { StudentFeesView } from './pages/StudentFeesView';
import { StudentIdCardView } from './pages/StudentIdCardView';

export function App() {
  const [auth, setAuth] = useState(() => getStoredStudentAuth());
  const [activeId, setActiveId] = useState('home');
  const [toast, setToast] = useState('');

  // Core profile + FY
  const [selectedYearId, setSelectedYearId] = useState('');
  const [profileData, setProfileData] = useState(null);
  const [academicsData, setAcademicsData] = useState(null);
  const [feesData, setFeesData] = useState(null);
  const [feesLoading, setFeesLoading] = useState(false);

  // Notices & pagination
  const [notices, setNotices] = useState([]);
  const [noticePage, setNoticePage] = useState(1);
  const [noticePag, setNoticePag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [noticeCategory, setNoticeCategory] = useState('All');

  // Grading & Leaves
  const [gradingScales, setGradingScales] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [leaveForm, setLeaveForm] = useState({
    fromDate: '',
    toDate: '',
    leaveType: 'Medical',
    reason: ''
  });
  const [submittingLeave, setSubmittingLeave] = useState(false);

  // Dynamic Notifications
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const knownNotifIdsRef = useRef(new Set());
  const firstNotifLoadRef = useRef(true);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleLogout = () => {
    clearStudentAuth();
    setAuth(null);
    setProfileData(null);
    setAcademicsData(null);
    setFeesData(null);
    setActiveId('home');
  };

  // Load Student Profile + Academics + Fees whenever logged in or FY switches
  useEffect(() => {
    if (!auth?.token) return;
    let cancelled = false;

    fetchStudentProfile(selectedYearId)
      .then((data) => {
        if (cancelled) return;
        setProfileData(data);
        if (!selectedYearId && data?.currentYear?._id) {
          setSelectedYearId(data.currentYear._id);
        }
      })
      .catch((err) => {
        if (err.message?.toLowerCase().includes('unauthorized')) {
          handleLogout();
        }
      });

    fetchStudentAcademics(selectedYearId)
      .then((data) => {
        if (!cancelled) setAcademicsData(data);
      })
      .catch(() => {});

    setFeesLoading(true);
    fetchStudentFees(selectedYearId)
      .then((data) => {
        if (!cancelled) setFeesData(data);
      })
      .catch(() => {
        if (!cancelled) setFeesData(null);
      })
      .finally(() => {
        if (!cancelled) setFeesLoading(false);
      });

    fetchStudentGrading()
      .then((rows) => {
        if (!cancelled) setGradingScales(rows);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [auth?.token, selectedYearId]);

  // Load Notices (server-side paginated)
  useEffect(() => {
    if (!auth?.token) return;
    fetchStudentNotices({ page: noticePage, limit: 8, category: noticeCategory })
      .then((res) => {
        setNotices(res.data || []);
        setNoticePag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      })
      .catch(() => {});
  }, [auth?.token, noticePage, noticeCategory]);

  // Load Leaves for selected FY
  async function loadLeaves(fyId = selectedYearId) {
    if (!auth?.token || !fyId) return;
    try {
      const res = await fetchStudentLeaves({ financialYearId: fyId, page: 1, limit: 20 });
      setLeaves(res.data || []);
    } catch {
      setLeaves([]);
    }
  }

  useEffect(() => {
    if (selectedYearId) loadLeaves(selectedYearId);
  }, [auth?.token, selectedYearId]);

  const loadNotifications = async () => {
    if (!auth?.token) return;
    setAlertsLoading(true);
    try {
      const res = await fetchStudentNotifications();
      const rows = res.data || [];
      setNotifications(rows);
      setUnreadCount(res.unreadCount || 0);

      if (!firstNotifLoadRef.current) {
        const newestUnread = rows.find((item) => !item.isRead && !knownNotifIdsRef.current.has(item._id));
        if (newestUnread) {
          notify(`${newestUnread.title}: ${newestUnread.message}`);
        }
      }

      knownNotifIdsRef.current = new Set(rows.map((r) => r._id));
      firstNotifLoadRef.current = false;
    } catch {
      // Keep UI responsive
    } finally {
      setAlertsLoading(false);
    }
  };

  useEffect(() => {
    if (!auth?.token) return;
    loadNotifications();
    const timer = setInterval(loadNotifications, 15000);
    return () => clearInterval(timer);
  }, [auth?.token, activeId]);

  const handleOpenNotification = (item) => {
    if (!item.isRead) {
      setNotifications((prev) => prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      markStudentNotificationRead(item._id).catch(() => {});
    }
    if (item.targetTab) setActiveId(item.targetTab);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllStudentNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      notify(err.message || 'Failed to mark notifications read');
    }
  };

  async function handleLeaveSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !leaveForm.fromDate || !leaveForm.toDate || !leaveForm.reason.trim()) {
      notify('Please fill From Date, To Date and Reason.');
      return;
    }
    setSubmittingLeave(true);
    try {
      const res = await submitStudentLeave({
        financialYearId: selectedYearId,
        ...leaveForm
      });
      notify(res.message || 'Leave submitted!');
      setLeaveForm({ fromDate: '', toDate: '', leaveType: 'Medical', reason: '' });
      await loadLeaves(selectedYearId);
    } catch (err) {
      notify(err.message || 'Failed to submit leave.');
    } finally {
      setSubmittingLeave(false);
    }
  }

  if (!auth?.token) {
    return <LoginPage onLoginSuccess={setAuth} />;
  }

  const student = profileData?.student || auth.student;
  const schoolProfile = profileData?.schoolProfile || {};
  const financialYears = profileData?.financialYears || [];
  const currentYear = profileData?.currentYear || null;
  const enrollment = profileData?.enrollment || null;
  const classTeacherName = profileData?.classTeacherName || academicsData?.classTeacherName || '';

  const allItems = studentMenuGroups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
  const activeItem = allItems.find((i) => i.id === activeId) || allItems[0];

  const slots = academicsData?.slots || [];
  const days = academicsData?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const entries = academicsData?.entries || [];
  const holidays = academicsData?.holidays || [];
  const feeSummary = feesData?.summary;

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-[#0F2A26] text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 border border-teal-700/40">
          <Sparkles className="w-4 h-4 text-teal-300" />
          <span>{toast}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Student Learning Desk"
        schoolProfile={schoolProfile}
        userName={student?.name || 'Student'}
        userRole={
          enrollment
            ? `${enrollment.className}-${enrollment.sectionName} • Roll #${enrollment.rollNo || '—'}`
            : student?.admissionNo || 'Student'
        }
        menuGroups={studentMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        notifications={notifications}
        unreadCount={unreadCount}
        alertsLoading={alertsLoading}
        onRefreshNotifications={loadNotifications}
        onOpenNotification={handleOpenNotification}
        onMarkAllRead={handleMarkAllRead}
        financialYears={financialYears}
        selectedYearId={selectedYearId}
        onYearChange={(id) => setSelectedYearId(id)}
        quickActionLabel="Digital ID Card"
        onQuickAction={() => setActiveId('certificates')}
        onLogout={handleLogout}
      >
        {/* HOME VIEW (Matching Super Admin Dashboard Studio) */}
        {activeId === 'home' && (
          <StudentHomeView
            student={student}
            schoolProfile={schoolProfile}
            currentYear={currentYear}
            enrollment={enrollment}
            classTeacherName={classTeacherName}
            feeSummary={feeSummary}
            academicsData={academicsData}
            notices={notices}
            totalNotices={noticePag.total || notices.length}
            onNavigate={setActiveId}
          />
        )}

        {/* TIMETABLE & HOLIDAYS VIEW */}
        {activeId === 'timetable' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 overflow-x-auto">
              <div>
                <h3 className="text-base font-display font-bold text-slate-900">
                  Weekly Class Timetable ({enrollment ? `${enrollment.className}-${enrollment.sectionName}` : '—'})
                </h3>
                <p className="text-xs text-slate-500">
                  Class Teacher: <strong>{classTeacherName || 'Not Assigned'}</strong> &bull; FY {currentYear?.label}
                </p>
              </div>

              {slots.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Period bell schedule has not been configured for FY {currentYear?.label} yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs min-w-[760px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-y border-slate-200">
                      <th className="py-2.5 px-3">Day</th>
                      {slots.map((slot) => (
                        <th key={slot.slotNo} className="py-2.5 px-3 text-center">
                          <div className="font-bold text-slate-800">{slot.label}</div>
                          <div className="text-[10px] text-slate-400">
                            {slot.startTime}-{slot.endTime}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {days.map((day) => (
                      <tr key={day} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 font-bold text-slate-900">{day}</td>
                        {slots.map((slot) => {
                          if (slot.isBreak) {
                            return (
                              <td
                                key={`${day}-${slot.slotNo}`}
                                className="py-3 px-2 text-center bg-amber-50/60 text-[10px] font-bold text-amber-800"
                              >
                                Break
                              </td>
                            );
                          }
                          const cell = entries.find((e) => e.day === day && e.slotNo === slot.slotNo);
                          return (
                            <td key={`${day}-${slot.slotNo}`} className="py-2.5 px-2 text-center">
                              {cell ? (
                                <div className="p-2 rounded-xl bg-cyan-50/70 border border-cyan-200/80">
                                  <div className="font-bold text-slate-900">{cell.subjectName}</div>
                                  <div className="text-[10px] text-cyan-800 truncate">
                                    {cell.teacherName || 'TBA'}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-base font-display font-bold text-slate-900">
                School Holiday &amp; Event Calendar (FY {currentYear?.label})
              </h3>
              {holidays.length === 0 ? (
                <p className="text-xs text-slate-500">No holidays added for this Financial Year yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {holidays.map((h) => (
                    <div key={h._id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="font-bold text-slate-900">{h.title}</div>
                      <div className="text-[11px] text-cyan-800 font-semibold mt-0.5">{h.date}</div>
                      <div className="text-[10px] text-slate-500 mt-1">
                        {h.type} &bull; {h.wings}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FEES, RECEIPTS & PASSBOOK VIEW */}
        {activeId === 'fees' && (
          <StudentFeesView
            feesData={feesData}
            loading={feesLoading}
            currentYear={currentYear}
            enrollment={enrollment}
            student={student}
            schoolProfile={schoolProfile}
          />
        )}

        {/* NOTICES & CIRCULARS VIEW */}
        {activeId === 'notices' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-display font-bold text-slate-900">School Notices &amp; Circulars</h3>
                <p className="text-xs text-slate-500">Official circulars published for students &amp; parents</p>
              </div>
              <select
                value={noticeCategory}
                onChange={(e) => {
                  setNoticeCategory(e.target.value);
                  setNoticePage(1);
                }}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                {['All', 'General', 'Academic', 'Admissions', 'Events', 'Sports', 'Holiday'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {notices.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">No circulars published yet.</div>
            ) : (
              <div className="space-y-3">
                {notices.map((n) => (
                  <div key={n._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                          {n.circularNo}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{n.title}</h4>
                      </div>
                      <span className="text-[11px] font-semibold text-cyan-800">{n.noticeDate}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{n.description}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 pt-1">
                      <span className="px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 font-bold">{n.category}</span>
                      {n.isUrgent && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">Urgent</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {noticePag.totalPages > 1 && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Page {noticePag.page} of {noticePag.totalPages} ({noticePag.total} notices)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!noticePag.hasPrev}
                    onClick={() => setNoticePage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={!noticePag.hasNext}
                    onClick={() => setNoticePage((p) => p + 1)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* LEAVE APPLICATION VIEW */}
        {activeId === 'leave' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleLeaveSubmit}
              className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs"
            >
              <h3 className="text-base font-display font-bold text-slate-900">Apply for Leave</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">From Date</label>
                  <input
                    type="date"
                    value={leaveForm.fromDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">To Date</label>
                  <input
                    type="date"
                    value={leaveForm.toDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Leave Type</label>
                <select
                  value={leaveForm.leaveType}
                  onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                >
                  {['Medical', 'Family', 'Personal', 'Other'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Reason</label>
                <textarea
                  rows={3}
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  placeholder="Write brief reason for absence..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submittingLeave || currentYear?.isLocked}
                className="w-full py-2.5 rounded-xl bg-cyan-800 hover:bg-cyan-900 text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submittingLeave ? 'Submitting...' : 'Submit Leave Request'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-base font-display font-bold text-slate-900">
                My Leave History (FY {currentYear?.label})
              </h3>
              {leaves.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No leave applications submitted yet.
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {leaves.map((lv) => (
                    <div
                      key={lv._id}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {lv.fromDate} to {lv.toDate} ({lv.leaveType})
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{lv.reason}</div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          lv.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : lv.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {lv.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* DIGITAL ID CARD & PASSWORD VIEW */}
        {activeId === 'certificates' && (
          <StudentIdCardView
            student={student}
            enrollment={enrollment}
            currentYear={currentYear}
            schoolProfile={schoolProfile}
            onNotify={notify}
          />
        )}

        {/* GRADING SCALE & EXAMS VIEW */}
        {activeId === 'exams' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-display font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              Official School CBSE Grading Scale
            </h3>
            {gradingScales.length === 0 ? (
              <p className="text-xs text-slate-500">No grading scale published by admin yet.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {gradingScales.map((g) => (
                  <div key={g._id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between">
                      <strong className="text-base font-display text-cyan-900">{g.grade}</strong>
                      <span className="font-bold text-slate-700">{g.gradePoint} pts</span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">
                      {g.minMarks}% &ndash; {g.maxMarks}%
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{g.remark}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TRANSPORT & COMMUTE VIEW */}
        {activeId === 'transport' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs max-w-2xl space-y-4 text-xs">
            <h3 className="text-base font-display font-bold text-slate-900 flex items-center gap-2">
              <Bus className="w-4 h-4 text-cyan-700" />
              Transport &amp; Commute Allocation
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Commute Mode</span>
                <strong className="text-sm text-slate-900">{student?.transportMode || 'Self Drop'}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Route / Hostel Slab</span>
                <strong className="text-sm text-slate-900">
                  {student?.transportSlabName || 'Not Assigned'}
                </strong>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Guardian &amp; Emergency Mobile</span>
                <strong className="text-sm text-slate-900">
                  {student?.guardianName} ({student?.phone})
                </strong>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Residential Address</span>
                <strong className="text-slate-900">{student?.address || 'Not Updated'}</strong>
              </div>
            </div>
          </div>
        )}

        {/* UPCOMING / UNBUILT MODULES */}
        {!['home', 'timetable', 'fees', 'notices', 'leave', 'certificates', 'exams', 'transport'].includes(
          activeId
        ) && <ModulePlaceholderCard item={activeItem} />}
      </PanelLayout>
    </>
  );
}

export default App;
