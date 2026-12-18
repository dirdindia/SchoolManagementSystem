import React, { useState } from 'react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { examMenuGroups, examAlerts } from './menuConfig';

const examSchedules = [
  { id: 'EX-2026-UT2', title: 'Unit Test-2 (Classes IX - XII)', dates: '14 Dec - 20 Dec 2026', marksLock: 'Open (88% Entered)', status: 'Ongoing' },
  { id: 'EX-2026-PRE', title: 'CBSE Pre-Board I (Class X & XII)', dates: '05 Jan - 18 Jan 2027', marksLock: 'Datesheet Published', status: 'Scheduled' }
];

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = examMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-violet-700 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Exam & Results Cell"
        port={5179}
        accentColor="violet"
        userName="Prof. K. Subramanian"
        userRole="Controller of Exams"
        menuGroups={examMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={examAlerts}
        quickActionLabel="Generate Hall Tickets"
        onQuickAction={() => showToast('Generated 420 QR Hall Tickets (excluding configured fee-defaulter holds).')}
        onNotify={showToast}
      >
        {(activeId === 'dashboard' || activeId === 'datesheet' || activeId === 'results') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Active Exam Cycle</span>
                <div className="text-2xl font-display font-extrabold text-slate-900 mt-1">Unit Test-2</div>
                <span className="text-[11px] text-emerald-600 font-semibold">88% Marks Submitted</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Hall Tickets Released</span>
                <div className="text-2xl font-display font-extrabold text-violet-700 mt-1">3,408 / 3,450</div>
                <span className="text-[11px] text-slate-500">42 Pending Principal Override</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">CBSE LOC Registration</span>
                <div className="text-2xl font-display font-extrabold text-emerald-700 mt-1">100% Verified</div>
                <span className="text-[11px] text-slate-500">Classes IX, X, XI & XII</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-display font-extrabold text-slate-900">Examination Windows & Result Moderation</h2>
              {examSchedules.map(ex => (
                <div key={ex.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{ex.id} — {ex.title}</p>
                    <p className="text-xs text-slate-500">{ex.dates} • {ex.marksLock}</p>
                  </div>
                  <button
                    onClick={() => showToast(`Dry-run Result Processing & Moderation check passed for ${ex.id}!`)}
                    className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold shrink-0"
                  >
                    Dry-Run Result Sheet
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {!['dashboard', 'datesheet', 'results'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Exam & Results Cell"
            rules={[
              'No result can be published unless every subject has marks or an approved code (AB/MED/EX) for all eligible students.',
              'Published results are locked; changes require Principal approval and auto-notify parents.',
              'Question Paper Vault views/downloads are encrypted and time-locked.'
            ]}
            reports={['Official Datesheet PDF', 'Hall Tickets (QR)', 'Consolidated Gazette', 'NEP Holistic Report Cards']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
