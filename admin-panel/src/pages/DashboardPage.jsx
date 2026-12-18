import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, Layers, BookOpen, UserCog, ArrowUpRight,
  UserPlus, UserCheck, CreditCard, Activity
} from 'lucide-react';
import { fetchSchoolProfile } from '../services/schoolProfileApi';
import { fetchAcademicOverview } from '../services/classesApi';
import { fetchStaffList } from '../services/staffApi';

const WING_COLORS = [
  'from-orange-500 to-amber-500',
  'from-teal-600 to-emerald-500',
  'from-[#0F2A26] to-teal-700',
  'from-emerald-600 to-teal-500',
  'from-stone-700 to-stone-900'
];

export function DashboardPage({ students = [], feeLedger = [], salaryPayouts = [], onSelectStudent }) {
  const navigate = useNavigate();
  const [schoolName, setSchoolName] = useState('School Command Studio');
  const [wingList, setWingList] = useState([]);
  const [academicStats, setAcademicStats] = useState({
    totalClasses: 0,
    totalSections: 0,
    totalSubjects: 0,
    totalCapacity: 0,
    totalStrength: 0
  });
  const [staffStats, setStaffStats] = useState({ total: 0, teachers: 0, active: 0 });

  useEffect(() => {
    fetchSchoolProfile()
      .then((profile) => {
        if (profile?.name) setSchoolName(profile.name);
      })
      .catch(() => {});

    fetchAcademicOverview()
      .then((data) => {
        if (data?.stats) setAcademicStats(data.stats);
        if (data?.wingSummary) {
          setWingList(
            data.wingSummary.map((w, i) => ({
              ...w,
              color: WING_COLORS[i % WING_COLORS.length]
            }))
          );
        }
      })
      .catch(() => {});

    fetchStaffList({ limit: 1 })
      .then((res) => {
        if (res?.stats) setStaffStats(res.stats);
      })
      .catch(() => {});
  }, []);

  const kpis = [
    {
      title: 'Total Staff & Faculty',
      value: staffStats.total || 0,
      sub: `${staffStats.teachers || 0} Teaching • ${staffStats.active || 0} Active Logins`,
      icon: UserCog,
      iconCls: 'bg-teal-50 text-teal-700 border border-teal-200/70',
      path: '/staff'
    },
    {
      title: 'Classes & Sections',
      value: `${academicStats.totalClasses || 0} / ${academicStats.totalSections || 0}`,
      sub: `Max Capacity: ${academicStats.totalCapacity || 0} seats`,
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
      title: 'Admitted Students',
      value: students.length,
      sub: students.length === 0 ? 'Student DB module pending' : 'Active in Directory',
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
              <span>{schoolName} • Live System Overview</span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-[28px] font-display font-extrabold tracking-tight text-stone-900 leading-tight">
                School Command Studio
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1.5 max-w-2xl leading-relaxed">
                Showing real database records only — zero dummy numbers. Configure Global Masters first before opening admissions and finance.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-stone-200/75 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate('/school-profile')}
              className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              School Profile
            </button>
            <button
              onClick={() => navigate('/classes')}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              Classes & Subjects
            </button>
            <button
              onClick={() => navigate('/staff?tab=hire')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-teal-50 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 text-teal-700" /> Staff & Credentials
            </button>
            <button
              onClick={() => navigate('/new-admission')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 text-xs font-semibold flex items-center gap-1.5"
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
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal-300">Module Status</span>
              <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 text-[10px] font-bold">
                Live DB
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div
                onClick={() => navigate('/fees-payroll')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">Fee Ledger Records</span>
                  <strong className="text-white font-bold tabular-nums">
                    {feeLedger.length} Logged
                  </strong>
                </div>
                <CreditCard className="w-4 h-4 text-teal-300 shrink-0" />
              </div>

              <div
                onClick={() => navigate('/fees-payroll')}
                className="p-3 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-stone-300 text-[11px] block">Salary Payout Records</span>
                  <strong className="text-white font-bold tabular-nums">
                    {salaryPayouts.length} Logged
                  </strong>
                </div>
                <Activity className="w-4 h-4 text-teal-300 shrink-0" />
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/all-panels')}
            className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#071A17] text-xs font-extrabold transition-colors"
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

      {/* Wing Capacity (Live DB) + Admitted Students List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bento-card p-6 rounded-[26px] space-y-4 tabular-nums">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-extrabold text-stone-900">Wing Seat Capacity (Live)</h3>
            <button onClick={() => navigate('/classes')} className="text-xs font-bold text-teal-700 hover:underline">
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
              <h3 className="text-base font-display font-extrabold text-stone-900">Recent Admitted Students</h3>
              <p className="text-[11px] text-stone-500">Live records will appear here once Student DB is connected</p>
            </div>
            <button onClick={() => navigate('/students')} className="text-xs font-bold text-teal-700 hover:underline shrink-0">
              All ({students.length}) &rarr;
            </button>
          </div>

          {students.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
              No students admitted yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {students.slice(0, 4).map((stu) => (
                <div
                  key={stu.id}
                  onClick={() => onSelectStudent?.(stu)}
                  className="p-3 rounded-2xl bg-stone-50/90 hover:bg-teal-50/60 border border-stone-200/70 flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-stone-900">{stu.name}</div>
                    <div className="text-[11px] text-stone-500">{stu.id} • Class {stu.grade}</div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                    {stu.fees}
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
