import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList, CalendarDays, Ticket, Award,
  ArrowRight, Lock, Unlock, CheckCircle2, FileSpreadsheet
} from 'lucide-react';
import { useExamPortal } from '../context/ExamPortalContext';

export function ExamDashboardPage() {
  const navigate = useNavigate();
  const { user, schoolProfile, activeYear, terms, stats, gradingScales } = useExamPortal();

  const kpis = [
    {
      label: 'Exam Terms',
      value: stats?.termsCount || 0,
      sub: `${stats?.publishedTerms || 0} Published`,
      icon: ClipboardList,
      tone: 'bg-teal-50 text-teal-700 border-teal-200',
      to: '/exam-setup'
    },
    {
      label: 'Datesheet Papers',
      value: stats?.schedulesCount || 0,
      sub: activeYear?.label || 'Active FY',
      icon: CalendarDays,
      tone: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      to: '/datesheet'
    },
    {
      label: 'Admit Cards Live',
      value: stats?.admitCardsReleasedTerms || 0,
      sub: 'Released Exam Terms',
      icon: Ticket,
      tone: 'bg-amber-50 text-amber-700 border-amber-200',
      to: '/hall-tickets'
    },
    {
      label: 'Recorded Marks',
      value: stats?.marksCount || 0,
      sub: `${stats?.openMarksTerms || 0} Open Windows`,
      icon: Award,
      tone: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      to: '/marks-control'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0F2A26] via-[#123530] to-[#0A1E1B] text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-teal-200">
              <span>{schoolProfile?.board || 'CBSE'} Examination Cell</span>
              <span>&bull;</span>
              <span>FY {activeYear?.label || 'Active Session'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
              Welcome, {user?.name || 'Exam Controller'}
            </h2>
            <p className="text-xs sm:text-sm text-teal-100/80 leading-relaxed">
              Manage exam terms, build datesheets with clash detection, release Fee-NOC Hall Tickets,
              control Teacher Gradebook marks windows, apply grace moderation, and publish NEP Report Cards.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/exam-setup')}
              className="px-4 py-2.5 rounded-xl bg-white text-[#0F2A26] font-bold text-xs flex items-center gap-1.5 shadow-md hover:bg-teal-50 transition-colors cursor-pointer"
            >
              Setup Exam Term <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/marks-control')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Marks Entry Control
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <button
              type="button"
              key={item.label}
              onClick={() => navigate(item.to)}
              className="bento-card p-5 rounded-[24px] text-left flex items-start justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  {item.label}
                </div>
                <div className="text-3xl font-display font-extrabold text-stone-900 tabular-nums">
                  {item.value}
                </div>
                <div className="text-xs font-medium text-stone-500">{item.sub}</div>
              </div>
              <div className={`p-3 rounded-2xl border ${item.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Terms Overview + Grading Scale */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">
                Active Examination Terms
              </h3>
              <p className="text-xs text-stone-500">Live window status synced with Teacher &amp; Student portals.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/exam-setup')}
              className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
            >
              Manage All
            </button>
          </div>

          {terms.length === 0 ? (
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500 space-y-2">
              <p>No examination terms created yet for {activeYear?.label || 'this session'}.</p>
              <button
                type="button"
                onClick={() => navigate('/exam-setup')}
                className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white font-bold text-xs cursor-pointer"
              >
                Create First Exam Term
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {terms.map((t) => (
                <div
                  key={t._id}
                  className="p-4 rounded-2xl bg-stone-50/90 border border-stone-200/80 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {t.code}
                      </span>
                      <span className="text-sm font-bold text-stone-900">{t.name}</span>
                      <span className="text-[10px] font-semibold text-stone-500">({t.termType})</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-1">
                      {new Date(t.startDate).toLocaleDateString('en-IN')} &ndash;{' '}
                      {new Date(t.endDate).toLocaleDateString('en-IN')} &bull; Weightage {t.weightagePct}%
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                    <span
                      className={`px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                        t.marksEntryOpen
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-stone-100 text-stone-600 border-stone-200'
                      }`}
                    >
                      {t.marksEntryOpen ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                      {t.marksEntryOpen ? 'Marks Open' : 'Marks Locked'}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full border ${
                        t.admitCardReleased
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : 'bg-stone-100 text-stone-500 border-stone-200'
                      }`}
                    >
                      {t.admitCardReleased ? 'Admit Card Live' : 'Admit Draft'}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                        t.isPublished
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-stone-100 text-stone-500 border-stone-200'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {t.isPublished ? 'Published' : 'Unpublished'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-teal-700" />
                Grading Scale ({schoolProfile?.board || 'CBSE'})
              </h3>
              <p className="text-xs text-stone-500">Auto-applied during mark entry &amp; report cards.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {gradingScales.map((g) => (
              <div key={g.grade} className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                <div className="flex items-center justify-between">
                  <strong className="font-display text-sm text-teal-900">{g.grade}</strong>
                  <span className="text-[11px] font-bold text-stone-600">{g.gradePoint} pts</span>
                </div>
                <div className="text-[11px] text-stone-600 mt-0.5 tabular-nums">
                  {g.minMarks}% &ndash; {g.maxMarks}%
                </div>
                <div className="text-[10px] text-stone-400 truncate">{g.remark}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
