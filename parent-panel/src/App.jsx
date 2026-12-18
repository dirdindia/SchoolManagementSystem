import React, { useState } from 'react';
import { Bus, CreditCard, MessageSquare, Send } from 'lucide-react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { parentMenuGroups, parentAlerts } from './menuConfig';

export function App() {
  const [activeId, setActiveId] = useState('home');
  const [selectedChild, setSelectedChild] = useState('Aarav Sharma (Class 10-A)');
  const [chatMessage, setChatMessage] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = parentMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    showToast(`Message delivered to Dr. Shalini Mukherji: "${chatMessage}"`);
    setChatMessage('');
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
        panelTitle="Parent & Guardian Portal"
        port={5181}
        accentColor="rose"
        userName="Mr. R. Sharma"
        userRole="Parent (2 Scholars)"
        menuGroups={parentMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={parentAlerts}
        quickActionLabel="Pay Fee ₹38,250"
        onQuickAction={() => showToast('Opening Razorpay UPI / Card Payment Gateway for Term 3 (₹38,250)...')}
        onNotify={showToast}
      >
        {(activeId === 'home' || activeId === 'transport' || activeId === 'fees' || activeId === 'messages') && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-700">Active Child Switcher:</span>
              <select
                value={selectedChild}
                onChange={(e) => setSelectedChild(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900"
              >
                <option>Aarav Sharma (Class 10-A)</option>
                <option>Myra Sharma (Class 6-B)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Bus className="w-4 h-4 text-amber-600" /> Live GPS Bus Tracker
                </h3>
                <p className="text-xs text-slate-600"><strong>Bus #09 (Vasant Kunj Express)</strong> • Speed 36 km/h • ETA Stop #4: <strong>4 mins</strong></p>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  RFID Boarded Safely @ 7:38 AM
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-rose-600" /> Fee Ledger ({selectedChild.split(' ')[0]})
                </h3>
                <p className="text-xs text-slate-600">Term 3 Tuition & Transport: <strong className="text-slate-900">₹38,250</strong></p>
                <button
                  onClick={() => showToast('Opening UPI QR & Receipt Generator...')}
                  className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  Pay Now via UPI / Card
                </button>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600" /> Direct Class Teacher Chat
                </h3>
                <form onSubmit={handleSendMessage} className="space-y-2">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Message Dr. Shalini Mukherji..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                  <button type="submit" className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                    <Send className="w-3.5 h-3.5" /> Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {!['home', 'transport', 'fees', 'messages'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Parent & Guardian Portal"
            rules={[
              'Parents see only their linked children; custody/pick-up restrictions are strictly enforced.',
              'Mobile number change requires OTP verification on old & new numbers.',
              'Payment receipts are generated only after gateway webhook confirmation.'
            ]}
            reports={['Fee Receipts & 80C Statement', 'NEP Report Card PDF', 'Consent Copies']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
