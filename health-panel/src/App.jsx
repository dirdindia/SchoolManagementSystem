import React, { useState } from 'react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { healthMenuGroups, healthAlerts } from './menuConfig';
import { initialSickRoomVisits, healthProfiles, iepCounsellingCases } from './mockData';

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [visits, setVisits] = useState(initialSickRoomVisits);
  const [newStudent, setNewStudent] = useState('');
  const [newComplaint, setNewComplaint] = useState('');
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const allItems = healthMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const logVisit = (e) => {
    e.preventDefault();
    if (!newStudent.trim() || !newComplaint.trim()) return;
    setVisits(prev => [
      { id: `SR-${203 + prev.length}`, student: newStudent, complaint: newComplaint, treatment: 'First Aid & Vitals Checked', outcome: 'Parent & Class Teacher Notified', time: 'Just now' },
      ...prev
    ]);
    notify(`Sick room visit logged for ${newStudent} — parent alert pushed!`);
    setNewStudent('');
    setNewComplaint('');
  };

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-rose-600 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{toast}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Health & Counselling"
        port={5188}
        accentColor="rose"
        userName="Dr. Nandini V."
        userRole="Campus Medical Officer"
        menuGroups={healthMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={healthAlerts}
        quickActionLabel="Emergency Playbook"
        onQuickAction={() => notify('Opened Anaphylaxis/Asthma/Injury Emergency Escalation Playbook.')}
        onNotify={notify}
      >
        {(activeId === 'dashboard' || activeId === 'sickroom') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={logVisit} className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 h-fit">
              <h2 className="text-base font-display font-extrabold text-slate-900">Log Sick Room Visit</h2>
              <input type="text" value={newStudent} onChange={e => setNewStudent(e.target.value)} placeholder="Student Name & Class" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs" />
              <input type="text" value={newComplaint} onChange={e => setNewComplaint(e.target.value)} placeholder="Complaint & Vitals" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Record & Notify Parent</button>
            </form>
            <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-display font-extrabold text-slate-900">Today's Infirmary Log</h2>
              {visits.map(v => (
                <div key={v.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div><p className="text-sm font-bold text-slate-900">{v.student} • {v.time}</p><p className="text-xs text-slate-600">{v.complaint} — {v.treatment}</p></div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold shrink-0">{v.outcome}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeId === 'profiles' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Encrypted Student Health & Allergy Registry</h2>
            {healthProfiles.map(hp => (
              <div key={hp.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div><p className="text-sm font-bold text-slate-900">{hp.student} • Blood {hp.blood}</p><p className="text-xs text-slate-500">Vaccination: {hp.vaccination} • Consent: {hp.consent}</p></div>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">{hp.allergyChip}</span>
              </div>
            ))}
          </div>
        )}

        {(activeId === 'counselling' || activeId === 'iep') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Confidential Counselling & IEP Accommodations</h2>
            {iepCounsellingCases.map(c => (
              <div key={c.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div><p className="text-sm font-bold text-slate-900">{c.student}</p><p className="text-xs text-slate-600">{c.focus} • {c.examFlag}</p></div>
                <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">{c.syncedExam ? 'Synced with Exam Cell' : 'Confidential File'}</span>
              </div>
            ))}
          </div>
        )}

        {!['dashboard', 'sickroom', 'profiles', 'counselling', 'iep'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Health & Counselling"
            rules={[
              'Counselling session notes are encrypted and hidden from teachers/parents except explicit shared summaries.',
              'Medications are administered only with written parental authorization.',
              'Mandatory safeguarding reporting overrides confidentiality if a child is at risk.'
            ]}
            reports={['Student Health Card PDF', 'Sick Room Register', 'Immunisation Status', 'IEP Exam Accommodation Letter']}
            onAction={notify}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
