import React, { useState } from 'react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { hrMenuGroups, hrAlerts } from './menuConfig';
import { schoolDetails, staffRoster, leaveRequests, payrollSummary } from './mockData';

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [leaves, setLeaves] = useState(leaveRequests);
  const [payrollLocked, setPayrollLocked] = useState(false);
  const [staffAttendance, setStaffAttendance] = useState(
    staffRoster.reduce((acc, s) => ({ ...acc, [s.id]: s.status === 'On Medical Leave' ? 'Leave' : 'Present' }), {})
  );
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const allItems = hrMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const approveLeave = (id) => {
    setLeaves(prev => prev.map(l => (l.id === id ? { ...l, status: 'Approved' } : l)));
    notify(`Leave ${id} approved! Academic Coordinator notified for class substitution.`);
  };

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-teal-700 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          <span>{toast}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="HR & Payroll"
        port={5187}
        accentColor="teal"
        userName="A. Nair"
        userRole="HR & Compliance Lead"
        menuGroups={hrMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={hrAlerts}
        quickActionLabel="Export Bank NEFT"
        onQuickAction={() => notify('Bank Advice NEFT file & PF/ESI ECR generated for Accounts.')}
        onNotify={notify}
      >
        {(activeId === 'dashboard' || activeId === 'staff-master' || activeId === 'credentials') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Active Staff</span>
                <p className="text-2xl font-display font-extrabold text-slate-900 mt-1">262</p>
                <span className="text-[11px] text-emerald-600 font-semibold">180 Faculty • 82 Support</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Staff Present Today</span>
                <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">96.2%</p>
                <span className="text-[11px] text-slate-500">Manual Register & Portal Check-In</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Compliance Alert</span>
                <p className="text-2xl font-display font-extrabold text-rose-600 mt-1">1 Expiring</p>
                <span className="text-[11px] text-rose-600">EMP-0103 Police Verif.</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Monthly Net Payroll</span>
                <p className="text-2xl font-display font-extrabold text-slate-900 mt-1">₹1.49 Cr</p>
                <span className="text-[11px] text-slate-500">{payrollLocked ? 'Locked' : 'Ready to Lock'}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
              <h2 className="text-base font-display font-extrabold text-slate-900 mb-4">Staff Credentials & POCSO Compliance</h2>
              <table className="w-full text-left text-xs">
                <thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-3 px-2">Staff</th><th className="py-3 px-2">Department</th><th className="py-3 px-2">Police Verification</th><th className="py-3 px-2">POCSO</th><th className="py-3 px-2">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {staffRoster.map(emp => (
                    <tr key={emp.id}>
                      <td className="py-3 px-2 font-bold text-slate-900">{emp.id} — {emp.name}</td>
                      <td className="py-3 px-2">{emp.dept}</td>
                      <td className="py-3 px-2 font-semibold">{emp.policeVerification}</td>
                      <td className="py-3 px-2 font-semibold">{emp.pocsoTraining}</td>
                      <td className="py-3 px-2"><span className={`px-2.5 py-0.5 rounded-full font-bold ${emp.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{emp.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeId === 'attendance' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-display font-extrabold text-slate-900">
                  Daily Staff & Teacher Attendance Register (No Biometric Needed)
                </h2>
                <p className="text-xs text-slate-500">
                  Mark Present / Late / Half-Day / Absent manually or sync Teacher Portal morning check-ins. Absent faculty triggers Substitution Manager.
                </p>
              </div>
              <button
                onClick={() => {
                  setStaffAttendance(staffRoster.reduce((acc, s) => ({ ...acc, [s.id]: 'Present' }), {}));
                  notify('All staff marked Present in today’s register!');
                }}
                className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold shrink-0"
              >
                Mark All Present
              </button>
            </div>
            <div className="space-y-2.5">
              {staffRoster.map(emp => (
                <div key={emp.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{emp.id} — {emp.name}</p>
                    <p className="text-xs text-slate-500">{emp.dept}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Present', 'Late', 'Half-Day', 'Absent', 'Leave'].map(st => (
                      <button
                        key={st}
                        onClick={() => {
                          setStaffAttendance(prev => ({ ...prev, [emp.id]: st }));
                          if (st === 'Absent' || st === 'Leave') {
                            notify(`${emp.name} marked ${st} — Academic Coordinator notified for class substitution.`);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                          staffAttendance[emp.id] === st
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeId === 'leaves' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Leave Approval & Substitution Bridge</h2>
            {leaves.map(l => (
              <div key={l.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div><p className="text-sm font-bold text-slate-900">{l.staff}</p><p className="text-xs text-slate-600">{l.type} • {l.dates} • {l.balance}</p></div>
                {l.status === 'Pending' ? (
                  <button onClick={() => approveLeave(l.id)} className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">Approve & Trigger Substitution</button>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Approved</span>
                )}
              </div>
            ))}
          </div>
        )}

        {(activeId === 'payroll' || activeId === 'statutory') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-extrabold text-slate-900">{schoolDetails.payrollMonth} Payroll Summary</h2>
              <button
                onClick={() => { setPayrollLocked(true); notify('Monthly Payroll locked & posted to Accounts!'); }}
                disabled={payrollLocked}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${payrollLocked ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-600 text-white'}`}
              >
                {payrollLocked ? 'Payroll Locked' : 'Approve & Lock Payroll'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {payrollSummary.map(row => (
                <div key={row.category} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-bold text-indigo-700">{row.category} ({row.count})</p>
                  <p className="text-xl font-display font-extrabold text-slate-900 mt-1">{row.net}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Gross: {row.gross} • Deductions: {row.pfEsiTds}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!['dashboard', 'staff-master', 'credentials', 'attendance', 'leaves', 'payroll', 'statutory'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="HR & Payroll"
            rules={[
              'Staff with expired police verification or mandatory POCSO training cannot take student-facing duty.',
              'Approved monthly payroll is immutable; later changes post as arrears.',
              'Salary data is masked from academic coordinators and visible only to HR & Accounts.'
            ]}
            reports={['Staff Directory', 'Monthly Payroll Register', 'PF/ESI/TDS Challans', 'Appraisal Sheets']}
            onAction={notify}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
