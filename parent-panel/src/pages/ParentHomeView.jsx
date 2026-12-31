import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, Award, Bell, BookOpen, CalendarDays,
  CreditCard, FileCheck2, IndianRupee, MessageSquare, Sparkles, UserCheck, Users
} from 'lucide-react';
import { useParentPortal } from '../context/ParentPortalContext';
import {
  fetchParentFamilySummary,
  fetchStudentAcademics,
  fetchStudentFees,
  fetchStudentNotices
} from '../services/parentPortalApi';

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export function ParentHomeView() {
  const navigate = useNavigate();
  const {
    auth,
    selectedYearId,
    activeChildId,
    setActiveChildId,
    guardianName,
    student,
    schoolProfile,
    currentYear,
    enrollment,
    classTeacherName: ctxClassTeacher,
    notify
  } = useParentPortal();

  const [familyChildren, setFamilyChildren] = useState([]);
  const [academicsData, setAcademicsData] = useState(null);
  const [feesData, setFeesData] = useState(null);
  const [notices, setNotices] = useState([]);
  const [totalNotices, setTotalNotices] = useState(0);

  useEffect(() => {
    if (!auth?.token) return;

    fetchParentFamilySummary(selectedYearId)
      .then((res) => setFamilyChildren(res?.children || []))
      .catch(() => {});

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
  }, [auth?.token, selectedYearId, activeChildId]);

  const classTeacherName = ctxClassTeacher || academicsData?.classTeacherName || '';
  const feeSummary = feesData?.summary;
  const activeSummary =
    familyChildren.find((c) => c._id === (activeChildId || student?._id)) || familyChildren[0];

  const slots = academicsData?.slots || [];
  const entries = academicsData?.entries || [];
  const holidays = academicsData?.holidays || [];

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
      path: '/fees'
    },
    {
      title: 'Child Attendance',
      value: `${activeSummary?.attendancePct ?? 100}%`,
      sub: activeSummary
        ? `${activeSummary.presentDays}/${activeSummary.totalDays} days • ${activeSummary.pendingLeaves} leave pending`
        : 'Daily class register',
      icon: UserCheck,
      iconCls: 'bg-teal-50 text-teal-700 border border-teal-200/70',
      path: '/attendance'
    },
    {
      title: 'Homework & Schedule',
      value: `${activeSummary?.homeworkCount ?? 0} Tasks`,
      sub: `${todaySchedule.length} Classes Today (${todayShort})`,
      icon: BookOpen,
      iconCls: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
      path: '/homework'
    },
    {
      title: 'Circulars & Holidays',
      value: `${totalNotices} / ${holidays.length}`,
      sub: `${totalNotices} Notices • ${holidays.length} FY Holidays`,
      icon: Bell,
      iconCls: 'bg-stone-100 text-stone-800 border border-stone-200',
      path: '/notices'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Row 1: Editorial Studio Hero + Dark Command Pulse Card (Matching Student, Teacher & Super Admin) */}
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
                {schoolProfile?.name || 'School Campus'} &bull; FY {currentYear?.label || '—'} &bull; Guardian Desk ({familyChildren.length || 1} Child)
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-[28px] font-display font-extrabold tracking-tight text-stone-900 leading-tight">
                Welcome back, {guardianName || student?.guardianName || 'Parent / Guardian'}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1.5 max-w-2xl leading-relaxed">
                Viewing <strong className="text-stone-800">{student?.name}</strong> ({student?.admissionNo}
                {enrollment ? ` • ${enrollment.className} - Section ${enrollment.sectionName}, Roll #${enrollment.rollNo}` : ''}).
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
              onClick={() => navigate('/fees')}
              className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <IndianRupee className="w-3.5 h-3.5 text-teal-300" /> Pay Fees &amp; Passbook
            </button>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Message Class Teacher
            </button>
            <button
              type="button"
              onClick={() => navigate('/leave')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-teal-50 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-teal-700" /> Apply Child Leave
            </button>
            <button
              type="button"
              onClick={() => navigate('/certificates')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-stone-700" /> Certificates &amp; TC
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
                Guardian Pulse &bull; {currentYear?.label || 'FY'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 text-[10px] font-bold">
                Live DB
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div
                onClick={() => navigate('/fees')}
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
                onClick={() => navigate('/attendance')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">
                    Attendance &amp; Transport ({todayShort})
                  </span>
                  <strong className="text-white font-bold tabular-nums text-sm">
                    {activeSummary?.attendancePct ?? 100}% Present &bull; {todaySchedule.length} Classes
                  </strong>
                  <span className="block text-[10px] text-teal-200/80 mt-0.5">
                    Commute: {student?.transportMode || 'Self Drop'}
                  </span>
                </div>
                <Sparkles className="w-4 h-4 text-teal-300 shrink-0" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/fees')}
            className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#071A17] text-xs font-extrabold transition-colors cursor-pointer"
          >
            Pay Child Fees &amp; Download Receipts &rarr;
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
              onClick={() => navigate(kpi.path)}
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

      {/* Row 3: My Children Overview Cards (For single or multiple siblings) */}
      {familyChildren.length > 0 && (
        <div className="bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-teal-700" />
                Linked Children Summary ({familyChildren.length})
              </h3>
              <p className="text-[11px] text-stone-500">
                Click any child card to switch active view across all Parent Desk modules.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {familyChildren.map((ch) => {
              const isSelected = ch._id === (activeChildId || student?._id);
              return (
                <div
                  key={ch._id}
                  onClick={() => {
                    if (!isSelected) {
                      setActiveChildId(ch._id);
                      notify(`Switched active child to ${ch.name} (${ch.classLabel})`);
                    }
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-teal-50/60 border-teal-500 shadow-2xs'
                      : 'bg-stone-50/90 border-stone-200/80 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-display font-extrabold text-stone-900">{ch.name}</div>
                      <div className="text-[11px] text-stone-500">
                        {ch.admissionNo} &bull; Class {ch.classLabel} &bull; Roll #{ch.rollNo}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isSelected
                          ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                          : 'bg-white text-stone-600 border-stone-200'
                      }`}
                    >
                      {isSelected ? 'Active Child' : 'Switch'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                    <div className="p-2.5 rounded-xl bg-white border border-stone-200/70">
                      <span className="text-[10px] text-stone-500 block">Attendance</span>
                      <strong className="text-stone-900">{ch.attendancePct}%</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-stone-200/70">
                      <span className="text-[10px] text-stone-500 block">Fee Balance</span>
                      <strong className="text-stone-900">{formatInr(ch.feeBalance)}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-stone-200/70">
                      <span className="text-[10px] text-stone-500 block">Homework</span>
                      <strong className="text-stone-900">{ch.homeworkCount} Task(s)</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Row 4: Fee Progress + Today's Classes | Recent Circulars & Holidays */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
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
                onClick={() => navigate('/timetable')}
                className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
              >
                Full Timetable &rarr;
              </button>
            </div>

            {todaySchedule.length === 0 ? (
              <div className="py-7 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
                No periods scheduled for {todayShort} in your child&apos;s timetable yet.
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

        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-display font-extrabold text-stone-900">
                  Recent School Notices
                </h3>
                <p className="text-[11px] text-stone-500">
                  Official circulars for Parents &amp; Students
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/notices')}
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
                    onClick={() => navigate('/notices')}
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
