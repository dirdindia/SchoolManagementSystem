import React, { useState } from 'react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { coordinatorMenuGroups, coordinatorAlerts } from './menuConfig';
import { initialSubstitutions, timetableSample, syllabusProgress, lessonPlans } from './mockData';

export function App() {
  const [activeId, setActiveId] = useState('substitutions');
  const [subs, setSubs] = useState(initialSubstitutions);
  const [plans, setPlans] = useState(lessonPlans);
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const allItems = coordinatorMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const assignSub = (id, teacherLabel) => {
    setSubs(prev => prev.map(s => (s.id === id ? { ...s, assignedTo: teacherLabel } : s)));
    notify(`Substitute assigned & push notification sent to ${teacherLabel}.`);
  };

  const approveLessonPlan = (id) => {
    setPlans(prev => prev.map(p => (p.id === id ? { ...p, status: 'Approved' } : p)));
    notify(`Lesson plan ${id} approved and synced with Syllabus Tracker.`);
  };

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-violet-700 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          <span>{toast}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Academic Coordinator"
        port={5177}
        accentColor="violet"
        userName="Prof. S. Narayanan"
        userRole="Academic Head"
        menuGroups={coordinatorMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={coordinatorAlerts}
        quickActionLabel="Run Clash Check"
        onQuickAction={() => notify('Conflict-free Timetable Check passed: 0 clashes.')}
        onNotify={notify}
      >
        {(activeId === 'dashboard' || activeId === 'substitutions') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-display font-extrabold text-slate-900">Daily Substitution Manager</h2>
            {subs.map(s => (
              <div key={s.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-100 text-violet-800 mr-2">{s.period}</span>
                  <span className="text-xs font-extrabold text-slate-900">{s.className}</span>
                  <p className="text-xs text-slate-600 mt-1">Absent: <strong>{s.absentTeacher}</strong> ({s.reason}) • Suggested: {s.suggestedSubstitute}</p>
                </div>
                {s.assignedTo ? (
                  <span className="px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">Assigned: {s.assignedTo}</span>
                ) : (
                  <button onClick={() => assignSub(s.id, s.suggestedSubstitute.split(' (')[0])} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold">1-Click Assign</button>
                )}
              </div>
            ))}
          </div>
        )}

        {activeId === 'timetable' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
            <h2 className="text-base font-display font-extrabold text-slate-900 mb-4">Morning Shift Master Timetable</h2>
            <table className="w-full text-left text-xs">
              <thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-3 px-3">Slot</th><th className="py-3 px-3">Class X-A</th><th className="py-3 px-3">Class X-B</th><th className="py-3 px-3">XI-Science</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {timetableSample.map(r => (
                  <tr key={r.period}><td className="py-3 px-3 font-bold">{r.period}</td><td className="py-3 px-3">{r.xA}</td><td className="py-3 px-3">{r.xB}</td><td className="py-3 px-3 text-indigo-700 font-semibold">{r.xiSci}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeId === 'syllabus' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Syllabus Coverage vs Plan</h2>
            {syllabusProgress.map(sp => (
              <div key={sp.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div><h3 className="text-sm font-bold text-slate-900">{sp.className} • {sp.subject}</h3><p className="text-xs text-slate-500">{sp.teacher}</p></div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${sp.status === 'On Track' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {sp.actual}% / {sp.planned}% • {sp.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeId === 'lesson-plans' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Lesson Plan Review Queue</h2>
            {plans.map(lp => (
              <div key={lp.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div><p className="text-sm font-bold">{lp.topic}</p><p className="text-xs text-slate-500">{lp.teacher} • {lp.wing}</p></div>
                {lp.status === 'Approved' ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Approved</span>
                ) : (
                  <button onClick={() => approveLessonPlan(lp.id)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold">Approve Plan</button>
                )}
              </div>
            ))}
          </div>
        )}

        {!['dashboard', 'substitutions', 'timetable', 'syllabus', 'lesson-plans'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Academic Coordinator"
            rules={[
              'Published timetable modifications require a logged reason and auto-notify teachers & parents.',
              'Teacher maximum periods per day and per week constraints enforced automatically.',
              'Substitutions cannot assign a teacher already scheduled in the same slot.'
            ]}
            reports={['Class Timetable PDF', 'Teacher Workload Sheet', 'Substitution Register', 'Syllabus Coverage Report']}
            onAction={notify}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
