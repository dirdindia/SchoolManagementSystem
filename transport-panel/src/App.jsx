import React, { useState } from 'react';
import { Bus, MapPin, Phone } from 'lucide-react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { transportMenuGroups, transportAlerts } from './menuConfig';

const fleets = [
  { id: 'Bus-01', route: 'Route 1: South Extension & GK', driver: 'Balvinder Singh', phone: '+91 98111-22331', students: 48, status: 'On Route (42 km/h)' },
  { id: 'Bus-04', route: 'Route 4: North Campus & Civil Lines', driver: 'Paramjit Singh', phone: '+91 98111-22334', students: 52, status: 'Delayed +6m (34 km/h)' },
  { id: 'Bus-09', route: 'Route 9: Vasant Kunj & Dwarka Express', driver: 'Rameshwar Yadav', phone: '+91 98111-22339', students: 45, status: 'Arrived at Campus' }
];

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = transportMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-amber-600 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Transport & GPS Fleet"
        port={5184}
        accentColor="amber"
        userName="Col. S. Gill"
        userRole="Transport Manager"
        menuGroups={transportMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={transportAlerts}
        quickActionLabel="Broadcast Route Delay"
        onQuickAction={() => showToast('Delay ETA alert sent via Push & WhatsApp to Bus-04 parents!')}
        onNotify={showToast}
      >
        {(activeId === 'dashboard' || activeId === 'tracking' || activeId === 'routes') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Active AC GPS Buses</span>
                <div className="text-2xl font-display font-extrabold text-slate-900 mt-1">28 Fleets</div>
                <span className="text-[11px] text-emerald-600 font-semibold">CCTV + Speed Governors ON</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Daily Commuters</span>
                <div className="text-2xl font-display font-extrabold text-amber-700 mt-1">1,420 Scholars</div>
                <span className="text-[11px] text-slate-500">RFID Pick & Drop Active</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Safety Compliance</span>
                <div className="text-2xl font-display font-extrabold text-emerald-700 mt-1">100% Valid</div>
                <span className="text-[11px] text-slate-500">Fitness, Permit & Lady Attendants</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900">Live Fleet Telemetry</h3>
              {fleets.map(f => (
                <div key={f.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{f.id} — {f.route}</p>
                    <p className="text-xs text-slate-500">Driver: {f.driver} ({f.phone}) • {f.students} Students</p>
                  </div>
                  <button
                    onClick={() => showToast(`Opened live GPS geofence map for ${f.id}`)}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 flex items-center gap-1"
                  >
                    <MapPin className="w-3.5 h-3.5" /> {f.status}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {!['dashboard', 'tracking', 'routes'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Transport Panel"
            rules={[
              'Vehicles or drivers with expired fitness, insurance, or police verification are blocked from roster assignment.',
              'Pre-primary drops at bus stops require authorised guardian OTP.',
              'Live GPS location is visible to parents only during trip hours for their child’s route.'
            ]}
            reports={['Stop-wise Student Manifest', 'Driver Compliance List', 'Fuel & Mileage Report', 'Transport ID Cards']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
