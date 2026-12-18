import React, { useState } from 'react';
import {
  CheckCircle2, XCircle, Users, TrendingUp, ClipboardCheck, IndianRupee, Lock
} from 'lucide-react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { principalMenuGroups, principalAlerts } from './menuConfig';
import {
  schoolDetails, initialApprovals, classAttendanceHeat, disciplineCases, teacherObservations, executiveMisData
} from './mockData';

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [approvals, setApprovals] = useState(initialApprovals);
  const [delegatedVP, setDelegatedVP] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleDecision = (id, decision) => {
    setApprovals(prev => prev.map(item => (item.id === id ? { ...item, status: decision } : item)));
    notify(`${id} marked as ${decision}${delegatedVP ? ' (Logged with VP Delegation)' : ''}.`);
  };

  const allItems = principalMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];
  const pendingCount = approvals.filter(a => a.status === 'Pending').length;

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          <span>{toast}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Principal & Vice Principal"
        port={5175}
        accentColor="indigo"
        userName="Dr. S. Mukherji"
        userRole="Principal"
        menuGroups={principalMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={principalAlerts}
        quickActionLabel={delegatedVP ? 'VP Delegation: ON' : 'Delegate to VP'}
        onQuickAction={() => {
          setDelegatedVP(!delegatedVP);
          notify(!delegatedVP ? `Approvals delegated to ${schoolDetails.vicePrincipal}` : 'VP Delegation revoked.');
        }}
        onNotify={notify}
      >
        {activeId === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500">Student Attendance</span>
                  <Users className="w-4 h-4 text-indigo-600" />
                </div>
                <p className="text-2xl font-display font-extrabold text-slate-900">95.6%</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">1 class pending</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500">Approval Inbox</span>
                  <ClipboardCheck className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-2xl font-display font-extrabold text-amber-700">{pendingCount} Pending</p>
                <p className="text-[11px] text-slate-500 mt-1">Concessions, TC & POs</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500">Fee Recovery (MTD)</span>
                  <IndianRupee className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-display font-extrabold text-slate-900">₹1.84 Cr</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">94% on-time</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-500">Board Readiness</span>
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-2xl font-display font-extrabold text-slate-900">98.4%</p>
                <p className="text-[11px] text-slate-500 mt-1">Syllabus 89% covered</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-display font-extrabold text-slate-900">Wing-wise Attendance Heatmap</h2>
              {classAttendanceHeat.map(row => (
                <div key={row.wing} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{row.wing}</p>
                    <p className="text-xs text-slate-500">Late: {row.late} • Unmarked: {row.unmarked}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-indigo-700 block">{row.present}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${row.alert === 'Normal' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{row.alert}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeId === 'approvals' || activeId === 'circular-approval' || activeId === 'tc-signoff') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Unified Approval Inbox</h2>
            {approvals.map(item => (
              <div key={item.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200 mr-2">{item.type}</span>
                  <span className="text-[11px] font-bold text-amber-700">{item.slaRemaining}</span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{item.subject}</h3>
                  <p className="text-xs text-slate-600">{item.requester} • {item.note}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.status === 'Pending' ? (
                    <>
                      <button onClick={() => handleDecision(item.id, 'Approved')} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => handleDecision(item.id, 'Rejected')} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold">{item.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {(activeId === 'discipline' || activeId === 'safeguarding') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Discipline, Merits & Restricted Safeguarding</h2>
            {disciplineCases.map(c => (
              <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{c.student}</span>
                    {c.restricted && <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold inline-flex items-center gap-1"><Lock className="w-3 h-3" /> Restricted Committee</span>}
                  </div>
                  <p className="text-xs text-slate-600">{c.category} • {c.date}</p>
                </div>
                <span className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold">{c.action}</span>
              </div>
            ))}
          </div>
        )}

        {activeId === 'observations' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
            <h2 className="text-base font-display font-extrabold text-slate-900 mb-4">Classroom Observations</h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 px-2">Faculty</th><th className="py-2 px-2">Subject</th><th className="py-2 px-2">Planning</th><th className="py-2 px-2">Engagement</th><th className="py-2 px-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teacherObservations.map(obs => (
                  <tr key={obs.id}>
                    <td className="py-3 px-2 font-bold text-slate-900">{obs.teacher}</td>
                    <td className="py-3 px-2">{obs.subject}</td>
                    <td className="py-3 px-2 font-bold text-indigo-700">{obs.planning}</td>
                    <td className="py-3 px-2 font-bold text-indigo-700">{obs.engagement}</td>
                    <td className="py-3 px-2"><span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">{obs.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(activeId.startsWith('mis-') || activeId === 'escalations') && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-display font-extrabold text-slate-900">Executive MIS & Enrolment Funnel</h2>
              {executiveMisData.funnel.map(f => (
                <div key={f.stage} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold">{f.stage}</span>
                  <span className="text-xs font-extrabold text-indigo-700">{f.count} ({f.rate})</span>
                </div>
              ))}
              {executiveMisData.escalatedGrievances.map(g => (
                <div key={g.id} className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-rose-950">{g.id} — {g.subject}</p>
                    <p className="text-[11px] text-rose-700">{g.parent} • SLA: {g.sla}</p>
                  </div>
                  <button onClick={() => notify(`Assigned ${g.id} for 2h resolution.`)} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Resolve</button>
                </div>
              ))}
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-display font-extrabold text-slate-900">Predictive Early-Warning Insights</h2>
              {executiveMisData.predictiveWarnings.map(pw => (
                <div key={pw.area} className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
                  <span className="text-xs font-extrabold text-amber-950 block">{pw.area}</span>
                  <p className="text-xs text-amber-900 mt-0.5">{pw.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!['dashboard', 'approvals', 'circular-approval', 'tc-signoff', 'discipline', 'safeguarding', 'observations', 'escalations'].includes(activeId) && !activeId.startsWith('mis-') && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Principal & Vice Principal"
            rules={[
              'Changing published exam results requires Principal approval with audit reason and parent alert.',
              'POCSO & safeguarding cases are restricted strictly to Principal and committee.',
              'Delegated VP approvals are logged with both Principal & VP names.'
            ]}
            reports={['Daily Principal Brief', 'Board Readiness Report', 'Observation Rubric PDF', 'Executive Board Pack']}
            onAction={notify}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
