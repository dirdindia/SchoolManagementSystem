import React, { useState } from 'react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { receptionMenuGroups, receptionAlerts } from './menuConfig';

const initialEnquiries = [
  { id: 'ENQ/26/0182', parent: 'Mr. Sandeep Kulkarni', child: 'Aanya (Grade III)', source: 'Website', stage: 'Visit Scheduled' },
  { id: 'ENQ/26/0183', parent: 'Mrs. Priya Nair', child: 'Rohan (Nursery)', source: 'Walk-in', stage: 'Application Issued' }
];

const initialGatePasses = [
  { id: 'GP/261207/001', student: 'Rohan Verma (VI-A)', guardian: 'Mrs. Anjali Verma (Mother • Photo Matched)', status: 'Verified & Exited' },
  { id: 'GP/261207/002', student: 'Meera Nair (IV-C)', guardian: 'Mr. Arvind Nair (Temp Auth • OTP Pending)', status: 'Awaiting Pick-up OTP' }
];

const initialCertificates = [
  { id: 'TC/26/0042', student: 'Kabir Verma (IX-B)', type: 'Transfer Certificate', dues: 'Cleared (Fees/Library/Bus)', status: 'Ready for QR Issue' },
  { id: 'BNF/26/0198', student: 'Aarav Sharma (X-A)', type: 'Bonafide Certificate', dues: 'Cleared', status: 'Issued' }
];

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [visitorName, setVisitorName] = useState('');
  const [gatePasses, setGatePasses] = useState(initialGatePasses);
  const [certs, setCerts] = useState(initialCertificates);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = receptionMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const handleCreatePass = (e) => {
    e.preventDefault();
    if (!visitorName.trim()) return;
    showToast(`Digital Visitor Gate Pass & Badge issued for ${visitorName}!`);
    setVisitorName('');
  };

  const verifyPickup = (id) => {
    setGatePasses(prev => prev.map(g => (g.id === id ? { ...g, status: 'Verified & Exited' } : g)));
    showToast(`Pick-up OTP verified for ${id}; Parent exit SMS sent!`);
  };

  const issueCertificate = (id) => {
    setCerts(prev => prev.map(c => (c.id === id ? { ...c, status: 'Issued with QR' } : c)));
    showToast(`${id} generated with Principal Digital Signature & QR Verification!`);
  };

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-rose-600 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Admissions & Front Office"
        port={5176}
        accentColor="rose"
        userName="A. Kapoor"
        userRole="Admission & Front Desk"
        menuGroups={receptionMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={receptionAlerts}
        quickActionLabel="+ New Enquiry"
        onQuickAction={() => { setActiveId('enquiries'); showToast('Opened New Enquiry Capture.'); }}
        onNotify={showToast}
      >
        {(activeId === 'dashboard' || activeId === 'visitors' || activeId === 'gate-pass' || activeId === 'pickup-otp') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 h-fit">
              <h2 className="text-base font-display font-extrabold text-slate-900">Issue Visitor Gate Pass</h2>
              <p className="text-xs text-slate-500">Create QR pass for walk-in parents, vendors, or campus inspectors.</p>
              <form onSubmit={handleCreatePass} className="flex gap-2.5">
                <input
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Visitor Full Name..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <button type="submit" className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs">
                  Issue Badge
                </button>
              </form>
            </div>
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-display font-extrabold text-slate-900">Early Leave & Pick-up OTP Verification</h2>
              {gatePasses.map(g => (
                <div key={g.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{g.id} — {g.student}</p>
                    <p className="text-xs text-slate-500">{g.guardian}</p>
                  </div>
                  {g.status === 'Awaiting Pick-up OTP' ? (
                    <button onClick={() => verifyPickup(g.id)} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold shrink-0">Verify OTP</button>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">{g.status}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeId === 'enquiries' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Admissions Enquiry CRM (2026-27)</h2>
            {initialEnquiries.map(enq => (
              <div key={enq.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">{enq.id} — {enq.child}</p>
                  <p className="text-xs text-slate-500">{enq.parent} • Source: {enq.source}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">{enq.stage}</span>
              </div>
            ))}
          </div>
        )}

        {(activeId === 'certificates' || activeId === 'tc-process') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">TC Clearance & QR Certificate Issuance</h2>
            {certs.map(c => (
              <div key={c.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{c.id} — {c.student} ({c.type})</p>
                  <p className="text-xs text-slate-500">Dues Check: {c.dues}</p>
                </div>
                {c.status === 'Ready for QR Issue' ? (
                  <button onClick={() => issueCertificate(c.id)} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Generate QR Certificate</button>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">{c.status}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {!['dashboard', 'visitors', 'gate-pass', 'pickup-otp', 'enquiries', 'certificates', 'tc-process'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Admissions & Front Office"
            rules={[
              'Child age and class eligibility checked against CBSE rules; exceptions need Principal approval.',
              'Permanent Admission Number is generated once on fee confirmation and never reused.',
              'TC cannot be issued with unpaid Fees, Library, Transport, or Hostel dues.'
            ]}
            reports={['Enquiry Register', 'Merit List PDF', 'Visitor & Gate Pass Log', 'Issued Certificate Registry']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
