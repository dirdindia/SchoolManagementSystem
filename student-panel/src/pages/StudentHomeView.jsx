import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, Award, BadgeCheck, Bell, BookOpen, CalendarDays,
  CreditCard, FileCheck2, IndianRupee, Sparkles
} from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { fetchStudentAcademics, fetchStudentFees, fetchStudentNotices } from '../services/studentPortalApi';

const TAB_TO_PATH = {
  home: '/',
  notices: '/notices',
  timetable: '/timetable',
  attendance: '/attendance',
  homework: '/homework',
  lms: '/lms',
  exams: '/exams',
  library: '/library',
  fees: '/fees',
  leave: '/leave',
  transport: '/transport',
  certificates: '/id-card',
  clubs: '/clubs'
};

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export function StudentHomeView() {
  const navigate = useNavigate();
  const {
    auth,
    selectedYearId,
    student,
    schoolProfile,
    currentYear,
    enrollment,
    classTeacherName: ctxClassTeacher
  } = useStudentPortal();

  const [academicsData, setAcademicsData] = useState(null);
  const [feesData, setFeesData] = useState(null);
  const [notices, setNotices] = useState([]);
  const [totalNotices, setTotalNotices] = useState(0);

  useEffect(() => {
    if (!auth?.token) return;
    fetchStudentAcademics(selectedYearId)
      .then((data) => setAcademicsData(data))
      .catch(() => {});

    fetchStudentFees(selectedYearId)
      .then((data) => setFeesData(data))
      .catch(() => setFeesData(null));

    fetchStudentNotices({ page: 1, limit: 8, category: 'All' })
      .then((res) => {
        setNotices(res.data || []);
        setTotalNotices(res.pagination?.total || (res.data || []).length);
      })
      .catch(() => {});
  }, [auth?.token, selectedYearId]);

  const classTeacherName = ctxClassTeacher || academicsData?.classTeacherName || '';
  const feeSummary = feesData?.summary;
  const onNavigate = (tab) => navigate(TAB_TO_PATH[tab] || '/');
  const slots = academicsData?.slots || [];
  const entries = academicsData?.entries || [];
  const holidays = academicsData?.holidays || [];
  const subjectTeachers = academicsData?.subjectTeachers || [];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayShort = dayNames[new Date().getDay()];
  const todaySchedule = entries
    .filter((e) => e.day === todayShort)
    .sort((a, b) => a.slotNo - b.slotNo);

  const paidCount = feeSummary?.paidPeriods?.length || 0;
  const totalPeriods = feeSummary?.periods?.length || 0;
  const feePct = totalPeriods > 0 ? Math.min(100, Math.round((paidCount / totalPeriods) * 100)) : 0;

  const kpis = [
    {
      title: `FY Fee Balance (${currentYear?.label || 'FY'})`,
      value: feeSummary ? formatInr(feeSummary.balanceDue) : '—',
      sub: feeSummary
        ? `Paid: ${formatInr(feeSummary.paidTotal)} • ${feeSummary.feeStatus}`
        : 'Fee slab not assigned yet',
      icon: IndianRupee,
      iconCls: 'bg-orange-50 text-orange-600 border border-orange-200/70',
      tab: 'fees'
    },
    {
      title: 'Weekly Periods Scheduled',
      value: entries.length,
      sub: `${subjectTeachers.length} Subject(s) • ${todaySchedule.length} Today (${todayShort})`,
      icon: CalendarDays,
      iconCls: 'bg-teal-50 text-teal-700 border border-teal-200/70',
      tab: 'timetable'
    },
    {
      title: 'House & Quota',
      value: student?.house || 'Unassigned',
      sub: `${student?.category || 'General'} Category • Roll #${enrollment?.rollNo || '—'}`,
      icon: Award,
      iconCls: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
      tab: 'certificates'
    },
    {
      title: 'Circulars & Holidays',
      value: `${totalNotices} / ${holidays.length}`,
      sub: `${totalNotices} Notices • ${holidays.length} FY Holidays`,
      icon: Bell,
      iconCls: 'bg-stone-100 text-stone-800 border border-stone-200',
      tab: 'notices'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Row 1: Editorial Studio Hero + Dark Command Pulse Card (Matching Super Admin Dashboard) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="xl:col-span-8 relative overflow-hidden rounded-[28px] bento-card studio-dot-grid p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-[11px] font-bold text-teal-800">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
              <span>
                {schoolProfile?.name || 'School Campus'} &bull; FY {currentYear?.label || '—'} &bull; {student?.admissionNo}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-[28px] font-display font-extrabold tracking-tight text-stone-900 leading-tight">
                Welcome back, {student?.name}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1.5 max-w-2xl leading-relaxed">
                {enrollment
                  ? `Enrolled in ${enrollment.className} - Section ${enrollment.sectionName} (Roll #${enrollment.rollNo}).`
                  : 'No enrollment found for this Financial Year.'}
                {classTeacherName ? (
                  <>
                    {' '}
                    Class Teacher: <strong className="text-stone-700">{classTeacherName}</strong>.
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-stone-200/75 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-300" /> Open Fee Passbook
            </button>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5" /> Weekly Timetable
            </button>
            <button
              type="button"
              onClick={() => onNavigate('certificates')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-teal-50 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <BadgeCheck className="w-3.5 h-3.5 text-teal-700" /> Digital ID Card
            </button>
            <button
              type="button"
              onClick={() => onNavigate('leave')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-stone-700" /> Apply Leave
            </button>
          </div>
        </motion.div>

        {/* Right Dark Emerald Pulse Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="xl:col-span-4 rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] p-6 text-white shadow-xl flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-300">
                Scholar Pulse &bull; {currentYear?.label || 'FY'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 text-[10px] font-bold">
                Live DB
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div
                onClick={() => onNavigate('fees')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">
                    Annual Net Fee / Paid
                  </span>
                  <strong className="text-white font-bold tabular-nums text-sm">
                    {feeSummary ? `${formatInr(feeSummary.paidTotal)} / ${formatInr(feeSummary.netAnnual)}` : 'Not Configured'}
                  </strong>
                  <span className="block text-[10px] text-teal-200/80 mt-0.5">
                    {feeSummary?.nextDuePeriod ? `Next Due: ${feeSummary.nextDuePeriod}` : 'All periods cleared'}
                  </span>
                </div>
                <CreditCard className="w-4 h-4 text-teal-300 shrink-0" />
              </div>

              <div
                onClick={() => onNavigate('timetable')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">
                    Today&apos;s Classes ({todayShort})
                  </span>
                  <strong className="text-white font-bold tabular-nums text-sm">
                    {todaySchedule.length} Period(s) Scheduled
                  </strong>
                  <span className="block text-[10px] text-teal-200/80 mt-0.5">
                    Transport: {student?.transportMode || 'Self Drop'}
                  </span>
                </div>
                <Sparkles className="w-4 h-4 text-teal-300 shrink-0" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('fees')}
            className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#071A17] text-xs font-extrabold transition-colors cursor-pointer"
          >
            View Fee Passbook &amp; Receipts &rarr;
          </button>
        </motion.div>
      </div>

      {/* Row 2: 4 Bento KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              onClick={() => onNavigate(kpi.tab)}
              className="bento-card p-5 rounded-[24px] cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl ${kpi.iconCls} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-400" />
              </div>
              <p className="text-xs font-medium text-stone-500">{kpi.title}</p>
              <p className="text-2xl font-display font-extrabold text-stone-900 mt-0.5">{kpi.value}</p>
              <p className="text-[11px] text-stone-400 mt-1">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Row 3: Today's Schedule + Fee Installment Progress & Recent Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Fee Progress + Today's Timetable */}
        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-5">
          {feeSummary && (
            <div className="space-y-2 pb-4 border-b border-stone-100 tabular-nums">
              <div className="flex items-center justify-between text-xs">
                <span className="font-display font-extrabold text-stone-900 text-sm">
                  FY Installment Progress ({feeSummary.billingCycle})
                </span>
                <span className="font-bold text-teal-700">
                  {paidCount} / {totalPeriods} Paid ({feePct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
                <div
                  style={{ width: `${feePct}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-extrabold text-stone-900">
                Today&apos;s Classes ({todayShort})
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('timetable')}
                className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
              >
                Full Timetable &rarr;
              </button>
            </div>

            {todaySchedule.length === 0 ? (
              <div className="py-7 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
                No periods scheduled for {todayShort} in your class timetable yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {todaySchedule.map((en) => {
                  const slot = slots.find((s) => s.slotNo === en.slotNo);
                  return (
                    <div
                      key={`${en.day}-${en.slotNo}`}
                      className="p-3.5 rounded-2xl bg-stone-50/90 border border-stone-200/70 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-bold text-stone-900">
                          {slot?.label || `Period ${en.slotNo}`}: {en.subjectName}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {en.teacherName || 'Teacher TBA'}
                          {slot ? ` • ${slot.startTime} - ${slot.endTime}` : ''}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                        {en.subjectCode || 'Class'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Recent Circulars & Upcoming Holidays */}
        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-display font-extrabold text-stone-900">
                  Recent School Notices
                </h3>
                <p className="text-[11px] text-stone-500">
                  Official circulars for Students &amp; Parents
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="text-xs font-bold text-teal-700 hover:underline shrink-0 cursor-pointer"
              >
                All ({totalNotices}) &rarr;
              </button>
            </div>

            {notices.length === 0 ? (
              <div className="py-7 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
                No published notices right now.
              </div>
            ) : (
              <div className="space-y-2.5">
                {notices.slice(0, 4).map((n) => (
                  <div
                    key={n._id}
                    onClick={() => onNavigate('notices')}
                    className="p-3 rounded-2xl bg-stone-50/90 hover:bg-teal-50/60 border border-stone-200/70 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate">{n.title}</div>
                      <div className="text-[11px] text-stone-500">
                        {n.category} &bull; {n.noticeDate}
                      </div>
                    </div>
                    {n.isUrgent ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                        Urgent
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200 shrink-0">
                        {n.circularNo}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {holidays.length > 0 && (
            <div className="pt-4 border-t border-stone-100 space-y-2">
              <div className="text-xs font-bold text-stone-700">Upcoming FY Holidays</div>
              <div className="flex flex-wrap gap-2">
                {holidays.slice(0, 4).map((h) => (
                  <span
                    key={h._id}
                    className="px-3 py-1 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] font-semibold text-amber-900"
                  >
                    {h.date}: {h.title}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
