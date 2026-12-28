import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, Layers, BookOpen, UserCog, ArrowUpRight,
  UserPlus, UserCheck, CreditCard, Activity, IndianRupee
} from 'lucide-react';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchSchoolProfile } from '../services/schoolProfileApi';
import { fetchAcademicOverview } from '../services/classesApi';
import { fetchStaffList } from '../services/staffApi';
import { fetchStudents } from '../services/studentsApi';
import { fetchFeeLedger, fetchPayrollRegister } from '../services/feesPayrollApi';

const WING_COLORS = [
  'from-orange-500 to-amber-500',
  'from-teal-600 to-emerald-500',
  'from-[#0F2A26] to-teal-700',
  'from-emerald-600 to-teal-500',
  'from-stone-700 to-stone-900'
];

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export function DashboardPage({ onSelectStudent }) {
  const navigate = useNavigate();
  const { selectedYear, selectedYearId } = useFinancialYear();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [schoolName, setSchoolName] = useState('School Command Studio');
  const [wingList, setWingList] = useState([]);
  const [academicStats, setAcademicStats] = useState({
    totalClasses: 0,
    totalSections: 0,
    totalSubjects: 0,
    totalCapacity: 0,
    totalStrength: 0
  });
  const [staffStats, setStaffStats] = useState({ totalAll: 0, teacherCount: 0, activeCount: 0 });
  const [recentStudents, setRecentStudents] = useState([]);
  const [studentStats, setStudentStats] = useState({ total: 0, feePaidCount: 0, feePendingCount: 0 });
  const [feeStats, setFeeStats] = useState({
    totalStudents: 0,
    paidCount: 0,
    dueCount: 0,
    totalCollected: 0,
    totalReceipts: 0
  });
  const [payrollStats, setPayrollStats] = useState({
    totalStaff: 0,
    paidCount: 0,
    pendingCount: 0,
    totalDisbursed: 0
  });
  const [loadingFy, setLoadingFy] = useState(false);

  // Global masters (non-FY)
  useEffect(() => {
    fetchSchoolProfile()
      .then((profile) => {
        if (profile?.name) setSchoolName(profile.name);
      })
      .catch(() => {});

    fetchStaffList({ limit: 1 })
      .then((res) => {
        if (res?.stats) setStaffStats(res.stats);
      })
      .catch(() => {});
  }, []);

  // Financial-Year scoped live stats
  useEffect(() => {
    let cancelled = false;
    setLoadingFy(true);

    const overviewReq = fetchAcademicOverview(selectedYearId)
      .then((data) => {
        if (cancelled || !data) return;
        if (data.stats) setAcademicStats(data.stats);
        if (data.wingSummary) {
          setWingList(
            data.wingSummary.map((w, i) => ({
              ...w,
              color: WING_COLORS[i % WING_COLORS.length]
            }))
          );
        }
      })
      .catch(() => {});

    if (!selectedYearId) {
      setRecentStudents([]);
      setStudentStats({ total: 0, feePaidCount: 0, feePendingCount: 0 });
      setFeeStats({ totalStudents: 0, paidCount: 0, dueCount: 0, totalCollected: 0, totalReceipts: 0 });
      setPayrollStats({ totalStaff: 0, paidCount: 0, pendingCount: 0, totalDisbursed: 0 });
      overviewReq.finally(() => {
        if (!cancelled) setLoadingFy(false);
      });
      return () => {
        cancelled = true;
      };
    }

    Promise.all([
      overviewReq,
      fetchStudents({ financialYearId: selectedYearId, page: 1, limit: 5 })
        .then((res) => {
          if (cancelled) return;
          setRecentStudents(res?.data || []);
          setStudentStats(res?.stats || { total: 0, feePaidCount: 0, feePendingCount: 0 });
        })
        .catch(() => {}),
      fetchFeeLedger({ financialYearId: selectedYearId, page: 1, limit: 1 })
        .then((res) => {
          if (cancelled || !res?.stats) return;
          setFeeStats(res.stats);
        })
        .catch(() => {}),
      fetchPayrollRegister({ financialYearId: selectedYearId, month: currentMonth, page: 1, limit: 1 })
        .then((res) => {
          if (cancelled || !res?.stats) return;
          setPayrollStats(res.stats);
        })
        .catch(() => {})
    ]).finally(() => {
      if (!cancelled) setLoadingFy(false);
    });

    return () => {
      cancelled = true;
    };
  }, [selectedYearId, currentMonth]);

  const kpis = [
    {
      title: 'Total Staff & Faculty',
      value: staffStats.totalAll ?? staffStats.total ?? 0,
      sub: `${staffStats.teacherCount ?? staffStats.teachers ?? 0} Teaching • ${staffStats.activeCount ?? staffStats.active ?? 0} Active Logins`,
      icon: UserCog,
      iconCls: 'bg-teal-50 text-teal-700 border border-teal-200/70',
      path: '/staff'
    },
    {
      title: 'Classes & Sections',
      value: `${academicStats.totalClasses || 0} / ${academicStats.totalSections || 0}`,
      sub: `Enrolled: ${academicStats.totalStrength || 0} / ${academicStats.totalCapacity || 0} seats`,
      icon: Layers,
      iconCls: 'bg-orange-50 text-orange-600 border border-orange-200/70',
      path: '/classes'
    },
    {
      title: 'Curriculum Subjects',
      value: academicStats.totalSubjects || 0,
      sub: 'Configured in Academic Master',
      icon: BookOpen,
      iconCls: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
      path: '/classes'
    },
    {
      title: `Admitted Students (${selectedYear?.label || 'FY'})`,
      value: studentStats.total || 0,
      sub: `${studentStats.feePaidCount || 0} Fee Paid • ${studentStats.feePendingCount || 0} Due/Pending`,
      icon: Users,
      iconCls: 'bg-stone-100 text-stone-800 border border-stone-200',
      path: '/students'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Command Header Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="xl:col-span-8 relative overflow-hidden rounded-[28px] bento-card studio-dot-grid p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-[11px] font-bold text-teal-800">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
              <span>
                {schoolName} • Live FY {selectedYear?.label || 'Setup Pending'}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-[28px] font-display font-extrabold tracking-tight text-stone-900 leading-tight">
                School Command Studio
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1.5 max-w-2xl leading-relaxed">
                Live operational pulse for Financial Year <strong>{selectedYear?.label || '—'}</strong> — admissions, wing occupancy, fee collection &amp; payroll synced from database.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-stone-200/75 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate('/school-profile')}
              className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              School Profile
            </button>
            <button
              onClick={() => navigate('/classes')}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              Classes &amp; Subjects
            </button>
            <button
              onClick={() => navigate('/fees-payroll')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-teal-50 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <IndianRupee className="w-3.5 h-3.5 text-teal-700" /> Fee Counter &amp; Payroll
            </button>
            <button
              onClick={() => navigate('/staff?tab=hire')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-teal-50 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-teal-700" /> Staff &amp; Credentials
            </button>
            <button
              onClick={() => navigate('/new-admission')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-stone-700" /> New Student
            </button>
          </div>
        </motion.div>

        {/* Right Radar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="xl:col-span-4 rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#133430] to-[#0A1D1A] p-6 text-white shadow-xl flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-300">
                Finance Pulse • {selectedYear?.label || 'FY'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 text-[10px] font-bold">
                {loadingFy ? 'Syncing...' : 'Live DB'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div
                onClick={() => navigate('/fees-payroll')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">
                    Fee Collected ({feeStats.totalReceipts || 0} Receipts)
                  </span>
                  <strong className="text-white font-bold tabular-nums text-sm">
                    {formatInr(feeStats.totalCollected)}
                  </strong>
                  <span className="block text-[10px] text-teal-200/80 mt-0.5">
                    {feeStats.paidCount || 0} Paid • {feeStats.dueCount || 0} Due
                  </span>
                </div>
                <CreditCard className="w-4 h-4 text-teal-300 shrink-0" />
              </div>

              <div
                onClick={() => navigate('/fees-payroll')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">
                    Salary Payouts ({currentMonth})
                  </span>
                  <strong className="text-white font-bold tabular-nums text-sm">
                    {formatInr(payrollStats.totalDisbursed)}
                  </strong>
                  <span className="block text-[10px] text-teal-200/80 mt-0.5">
                    {payrollStats.paidCount || 0} / {payrollStats.totalStaff || 0} Staff Paid
                  </span>
                </div>
                <Activity className="w-4 h-4 text-teal-300 shrink-0" />
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/all-panels')}
            className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#071A17] text-xs font-extrabold transition-colors cursor-pointer"
          >
            Open Panels Explorer &rarr;
          </button>
        </motion.div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              onClick={() => navigate(kpi.path)}
              className="bento-card p-5 rounded-[24px] cursor-pointer hover:border-teal-300 transition-all"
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

      {/* Wing Capacity (Live DB) + Recent Admitted Students */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4 tabular-nums">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-extrabold text-stone-900">
              Wing Seat Capacity ({selectedYear?.label || 'Global'})
            </h3>
            <button onClick={() => navigate('/classes')} className="text-xs font-bold text-teal-700 hover:underline cursor-pointer">
              Manage Classes &rarr;
            </button>
          </div>
          <div className="space-y-3.5">
            {wingList.length === 0 ? (
              <p className="text-xs text-stone-400 py-4">No wing data loaded yet.</p>
            ) : (
              wingList.map((w) => (
                <div key={w.wing} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-stone-700">{w.wing}</span>
                    <span className="text-stone-500 font-medium">
                      <strong className="text-stone-900">{w.strength}</strong> / {w.capacity} ({w.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      style={{ width: `${w.pct}%` }}
                      className={`h-full rounded-full bg-gradient-to-r ${w.color}`}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">
                Recent Admitted Students
              </h3>
              <p className="text-[11px] text-stone-500">
                Latest admissions in FY {selectedYear?.label || '—'} — click any scholar to open 360° dossier
              </p>
            </div>
            <button onClick={() => navigate('/students')} className="text-xs font-bold text-teal-700 hover:underline shrink-0 cursor-pointer">
              All ({studentStats.total || 0}) &rarr;
            </button>
          </div>

          {recentStudents.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
              No students admitted in FY {selectedYear?.label || 'selected session'} yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentStudents.map((stu) => (
                <div
                  key={stu._id || stu.admissionNo}
                  onClick={() => onSelectStudent?.(stu)}
                  className="p-3 rounded-2xl bg-stone-50/90 hover:bg-teal-50/60 border border-stone-200/70 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-stone-900">{stu.name}</div>
                    <div className="text-[11px] text-stone-500">
                      {stu.admissionNo} • {stu.className}-{stu.sectionName} (Roll #{stu.rollNo || '—'})
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      stu.feeStatus === 'Paid'
                        ? 'bg-teal-50 text-teal-800 border-teal-200'
                        : stu.feeStatus === 'Partial'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {stu.feeStatus || 'Pending'}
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
