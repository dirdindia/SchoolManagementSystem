import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, BadgeCheck, BookOpen, CalendarDays,
  Clock, FileCheck2, Sparkles, UserCheck
} from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { fetchStaffTimetable } from '../services/staffPortalApi';

const TAB_TO_PATH = {
  dashboard: '/',
  notices: '/notices',
  timetable: '/timetable',
  attendance: '/attendance',
  homework: '/homework',
  'class-teacher': '/class-teacher',
  'student-profiles': '/students',
  'my-leaves': '/my-leaves',
  salary: '/salary',
  profile: '/profile',
  gradebook: '/gradebook',
  lms: '/lms',
  houses: '/houses'
};

export function TeacherDashboardView() {
  const navigate = useNavigate();
  const {
    auth,
    selectedYearId,
    staffProfile,
    user,
    schoolProfile,
    currentYear,
    classTeacherSections,
    subjectAllocations,
    pendingLeavesCount
  } = useStaffPortal();

  const [timetableData, setTimetableData] = useState(null);

  useEffect(() => {
    if (!auth?.token) return;
    fetchStaffTimetable(selectedYearId)
      .then((data) => setTimetableData(data))
      .catch(() => {});
  }, [auth?.token, selectedYearId]);

  const onNavigate = (tab) => navigate(TAB_TO_PATH[tab] || '/');
  const slots = timetableData?.slots || [];
  const myPeriods = timetableData?.myPeriods || [];
  const holidays = timetableData?.holidays || [];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayShort = dayNames[new Date().getDay()];
  const todayClasses = myPeriods
    .filter((p) => p.day === todayShort)
    .sort((a, b) => a.slotNo - b.slotNo);

  const displayName = staffProfile?.name || user?.name || 'Teacher';
  const empCode = staffProfile?.empCode || user?.empCode || '';

  const kpis = [
    {
      title: 'Subject Allocations',
      value: subjectAllocations.length,
      sub: staffProfile?.subject ? `Primary: ${staffProfile.subject}` : 'Mapped in FY Master',
      icon: BookOpen,
      iconCls: 'bg-teal-50 text-teal-700 border border-teal-200/70',
      tab: 'timetable'
    },
    {
      title: 'Weekly Teaching Periods',
      value: myPeriods.length,
      sub: `${todayClasses.length} Scheduled Today (${todayShort})`,
      icon: CalendarDays,
      iconCls: 'bg-orange-50 text-orange-600 border border-orange-200/70',
      tab: 'timetable'
    },
    {
      title: 'Student Leaves Pending',
      value: pendingLeavesCount,
      sub: classTeacherSections.length
        ? `Class Teacher: ${classTeacherSections.map((c) => `${c.className}-${c.sectionName}`).join(', ')}`
        : 'Review student requests',
      icon: FileCheck2,
      iconCls: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
      tab: 'class-teacher'
    },
    {
      title: `FY Holidays (${currentYear?.label || 'FY'})`,
      value: holidays.length,
      sub: 'Official school calendar dates',
      icon: BadgeCheck,
      iconCls: 'bg-stone-100 text-stone-800 border border-stone-200',
      tab: 'timetable'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Row 1: Editorial Studio Hero + Dark Command Pulse Card (Matching Super Admin) */}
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
                {schoolProfile?.name || 'School Campus'} &bull; FY {currentYear?.label || '—'}
                {empCode ? ` • ${empCode}` : ''}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-[28px] font-display font-extrabold tracking-tight text-stone-900 leading-tight">
                Welcome back, {displayName}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1.5 max-w-2xl leading-relaxed">
                {staffProfile?.dept || 'Faculty'}
                {staffProfile?.designation ? ` — ${staffProfile.designation}` : ''}.
                {classTeacherSections.length > 0
                  ? ` Class Teacher of ${classTeacherSections.map((c) => `${c.className}-${c.sectionName}`).join(', ')}.`
                  : ' Manage daily student attendance, homework & leave approvals synced directly to Student Panel.'}
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-stone-200/75 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-teal-300" /> Mark Attendance
            </button>
            <button
              type="button"
              onClick={() => onNavigate('homework')}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" /> Assign Homework
            </button>
            <button
              type="button"
              onClick={() => onNavigate('class-teacher')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-teal-50 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-teal-700" /> Leave Approvals ({pendingLeavesCount})
            </button>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5 text-stone-700" /> My Timetable
            </button>
          </div>
        </motion.div>

        {/* Right Dark Pulse Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="xl:col-span-4 rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] p-6 text-white shadow-xl flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-300">
                Faculty Pulse &bull; {currentYear?.label || 'FY'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 text-[10px] font-bold">
                Live DB
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div
                onClick={() => onNavigate('timetable')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">
                    Today&apos;s Teaching Load ({todayShort})
                  </span>
                  <strong className="text-white font-bold tabular-nums text-sm">
                    {todayClasses.length} Period(s) Today
                  </strong>
                  <span className="block text-[10px] text-teal-200/80 mt-0.5">
                    {myPeriods.length} total weekly periods mapped
                  </span>
                </div>
                <Clock className="w-4 h-4 text-teal-300 shrink-0" />
              </div>

              <div
                onClick={() => onNavigate('class-teacher')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">Student Leave Queue</span>
                  <strong className="text-white font-bold tabular-nums text-sm">
                    {pendingLeavesCount} Pending Review
                  </strong>
                  <span className="block text-[10px] text-teal-200/80 mt-0.5">
                    Updates sync straight to Student Bell
                  </span>
                </div>
                <Sparkles className="w-4 h-4 text-teal-300 shrink-0" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#071A17] text-xs font-extrabold transition-colors cursor-pointer"
          >
            Open Daily Attendance Marker &rarr;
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

      {/* Row 3: Today's Periods + My Subject Allocations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-extrabold text-stone-900">
              Today&apos;s Teaching Schedule ({todayShort})
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
            >
              Full Week &rarr;
            </button>
          </div>

          {todayClasses.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
              No periods scheduled for {todayShort} in FY {currentYear?.label}.
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayClasses.map((p, i) => {
                const slot = slots.find((s) => s.slotNo === p.slotNo);
                return (
                  <div
                    key={`${p.className}-${p.sectionName}-${p.slotNo}-${i}`}
                    className="p-3.5 rounded-2xl bg-stone-50/90 border border-stone-200/70 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-stone-900">
                        {slot?.label || `Period ${p.slotNo}`}: {p.subjectName}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {p.className}-{p.sectionName}
                        {slot ? ` • ${slot.startTime} - ${slot.endTime}` : ''}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                      {p.subjectCode || 'Period'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-extrabold text-stone-900">
              My Subject &amp; Class Allocations
            </h3>
            <span className="text-xs font-bold text-teal-700">{subjectAllocations.length} Assigned</span>
          </div>

          {subjectAllocations.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
              No class-subject allocations assigned for FY {currentYear?.label} yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {subjectAllocations.map((sa, idx) => (
                <div
                  key={`${sa.classId}-${sa.sectionName}-${sa.subjectCode}-${idx}`}
                  className="p-3.5 rounded-2xl bg-stone-50/90 border border-stone-200/70 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-stone-900">{sa.subjectName}</div>
                    <div className="text-[11px] text-stone-500">
                      {sa.className} - Section {sa.sectionName} ({sa.subjectCode})
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    {sa.periodsPerWeek} / wk
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
