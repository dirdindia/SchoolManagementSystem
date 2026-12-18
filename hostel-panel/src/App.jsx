import React, { useState } from 'react';
import { Building, Utensils } from 'lucide-react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { hostelMenuGroups, hostelAlerts } from './menuConfig';

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = hostelMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-teal-700 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Hostel & Boarding Desk"
        port={5185}
        accentColor="teal"
        userName="Col. R.K. Joshi"
        userRole="Chief Warden"
        menuGroups={hostelMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={hostelAlerts}
        quickActionLabel="Start Roll Call"
        onQuickAction={() => showToast('Night Roll Call opened across Boys & Girls Blocks (420 boarders).')}
        onNotify={showToast}
      >
        {(activeId === 'dashboard' || activeId === 'rollcall' || activeId === 'mess') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Residential Scholars</span>
                <div className="text-2xl font-display font-extrabold text-slate-900 mt-1">420</div>
                <span className="text-[11px] text-emerald-600 font-semibold">92% Occupancy</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Blocks Active</span>
                <div className="text-2xl font-display font-extrabold text-teal-700 mt-1">3 Blocks (A, B, C)</div>
                <span className="text-[11px] text-slate-500">Gender & Wing Segregated</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Approved Outings</span>
                <div className="text-2xl font-display font-extrabold text-amber-700 mt-1">6 Students</div>
                <span className="text-[11px] text-slate-500">Curfew Return: 6:00 PM Sun</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Mess Attendance Today</span>
                <div className="text-2xl font-display font-extrabold text-indigo-700 mt-1">414 / 420</div>
                <span className="text-[11px] text-slate-500">Allergy-Safe Meals Active</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-teal-600" /> Today's Boarding Mess Menu & Nutrition
                </h3>
                <p className="text-xs text-slate-600 mt-1">Dinner: Dal Tadka, Paneer Bhurji, Phulka, Jeera Rice, Seasonal Salad & Kheer (Jain counter separate).</p>
              </div>
              <button onClick={() => showToast('Mess stock & hygiene checklist verified for today!')} className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold shrink-0">
                Verify Hygiene Log
              </button>
            </div>
          </div>
        )}

        {!['dashboard', 'rollcall', 'mess'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Hostel & Boarding"
            rules={[
              'Student can occupy only one active bed; gender and age wing rules enforced.',
              'Outings require explicit parent consent and authorised pick-up ID verification.',
              'Long-absence mess fee rebates and room clearance sync automatically with Accounts.'
            ]}
            reports={['Room Allocation Sheet', 'Roll Call Register', 'Outing Gate Log', 'Mess Cost Statement']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
