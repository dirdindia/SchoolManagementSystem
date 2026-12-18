import React, { useState } from 'react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { accountantMenuGroups, accountantAlerts } from './menuConfig';

const canteenItems = [
  { id: 'CNT-1', item: 'Millet Idli Sambar Bowl', price: 45, allergen: 'Nut-Free' },
  { id: 'CNT-2', item: 'Whole Wheat Paneer Wrap', price: 65, allergen: 'Dairy' },
  { id: 'CNT-3', item: 'Peanut Chikki Protein Bar', price: 30, allergen: 'Peanuts' }
];

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [canteenStudent] = useState('STU-1002 (Ananya Iyer • Peanut Allergy)');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = accountantMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const billCanteenItem = (item) => {
    if (canteenStudent.includes('Peanut') && item.allergen === 'Peanuts') {
      showToast(`ALLERGY BLOCKED: Cannot sell ${item.item} to ${canteenStudent}!`);
      return;
    }
    showToast(`₹${item.price} settled from RFID Wallet for ${item.item}.`);
  };

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-amber-600 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Fees & Accounts Panel"
        port={5182}
        accentColor="amber"
        userName="R. Nair"
        userRole="Chief Accountant"
        menuGroups={accountantMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={accountantAlerts}
        quickActionLabel="+ Collect Offline Fee"
        onQuickAction={() => showToast('Opening Cash / Cheque / UPI Fee Collection Modal...')}
        onNotify={showToast}
      >
        {(activeId === 'dashboard' || activeId === 'collection') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Collected Today</span>
                <div className="text-2xl font-bold font-display text-emerald-700 mt-1">₹4,85,000</div>
                <span className="text-[11px] text-slate-500">22 Transactions</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Month Collections</span>
                <div className="text-2xl font-bold font-display text-slate-900 mt-1">₹1.84 Cr</div>
                <span className="text-[11px] text-emerald-600 font-semibold">94.6% Target</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Pending Arrears</span>
                <div className="text-2xl font-bold font-display text-rose-600 mt-1">₹14.2 L</div>
                <span className="text-[11px] text-rose-600">38 Defaulters &gt;60d</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Operating Surplus</span>
                <div className="text-2xl font-bold font-display text-indigo-700 mt-1">21.8%</div>
                <span className="text-[11px] text-slate-500">Tally Synced</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs overflow-x-auto">
              <h3 className="text-base font-bold text-slate-900 mb-4">Recent Fee Collections & Receipts</h3>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Receipt #</th><th className="py-3 px-4">Student</th><th className="py-3 px-4">Grade</th><th className="py-3 px-4">Amount</th><th className="py-3 px-4">Mode</th><th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-amber-700">RC/26/008941</td>
                    <td className="py-3 px-4 font-bold text-slate-900">Aarav Sharma</td>
                    <td className="py-3 px-4">Class 10-A</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">₹38,250</td>
                    <td className="py-3 px-4">UPI (Razorpay)</td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => showToast('Printing Official School Receipt PDF with QR...')} className="text-indigo-600 font-bold">Print Receipt &rarr;</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeId === 'canteen-pos' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">Cashless Canteen Wallet POS (Allergy Check Active)</h3>
              <span className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">{canteenStudent}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {canteenItems.map(item => (
                <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.item}</p>
                    <p className="text-xs text-slate-500">Allergen: {item.allergen}</p>
                  </div>
                  <button onClick={() => billCanteenItem(item)} className="py-2 rounded-xl bg-amber-600 text-white text-xs font-bold">
                    Deduct ₹{item.price}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeId === 'alumni-fund' || activeId === 'finance-mis') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-slate-900">Financial Surplus & Alumni Endowment Ledger</h3>
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">Gurukul Merit-cum-Means Alumni Endowment 2026</p>
                <p className="text-xs text-slate-600">46 Alumni Donors • 80G Tax Receipts Issued</p>
              </div>
              <span className="text-base font-display font-extrabold text-amber-800">₹18.5 L / ₹25.0 L</span>
            </div>
          </div>
        )}

        {!['dashboard', 'collection', 'canteen-pos', 'alumni-fund', 'finance-mis'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Fees & Accounts"
            rules={[
              'Issued fee receipts cannot be deleted; cancellations require a reversal entry with Principal approval.',
              'Concessions are masked from teachers and visible only to Accounts and Principal.',
              'Duplicate payment references are rejected and closed days cannot be back-dated.'
            ]}
            reports={['Fee Receipt RC/YY/######', 'Class-wise Dues Summary', 'Day Closing Sheet', 'Tally Trial Balance']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
