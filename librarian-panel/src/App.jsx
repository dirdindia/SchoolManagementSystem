import React, { useState } from 'react';
import { Barcode } from 'lucide-react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { libraryMenuGroups, libraryAlerts } from './menuConfig';

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [isbn, setIsbn] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allItems = libraryMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const handleScan = (e) => {
    e.preventDefault();
    if (!isbn.trim()) return;
    showToast(`ISBN ${isbn} scanned & issued/returned via RFID Desk!`);
    setIsbn('');
  };

  return (
    <>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-purple-700 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Library & E-Resources"
        port={5183}
        accentColor="purple"
        userName="Ms. S. Sen"
        userRole="Chief Librarian"
        menuGroups={libraryMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={libraryAlerts}
        quickActionLabel="Barcode Scan Desk"
        onQuickAction={() => setActiveId('issue-return')}
        onNotify={showToast}
      >
        {(activeId === 'dashboard' || activeId === 'issue-return') && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Total Collection</span>
                <div className="text-2xl font-display font-extrabold text-slate-900 mt-1">35,420 Volumes</div>
                <span className="text-[11px] text-emerald-600 font-semibold">+ 12,000 E-Journals (JSTOR/IEEE)</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Books Issued Today</span>
                <div className="text-2xl font-display font-extrabold text-purple-700 mt-1">128 Transactions</div>
                <span className="text-[11px] text-slate-500">RFID Self-Checkout Active</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-semibold">Overdue Holds</span>
                <div className="text-2xl font-display font-extrabold text-rose-600 mt-1">14 Books</div>
                <span className="text-[11px] text-slate-500">Synced with TC Clearance</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs max-w-2xl space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Barcode className="w-4 h-4 text-purple-700" /> Rapid ISBN / Accession Checkout Desk
              </h3>
              <form onSubmit={handleScan} className="flex gap-3">
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  placeholder="Scan ISBN or ACC-000142..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold">
                  Process Scan
                </button>
              </form>
            </div>
          </div>
        )}

        {!['dashboard', 'issue-return'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Library Panel"
            rules={[
              'Reference books cannot be issued outside reading rooms; reserved books cannot be renewed.',
              'Students with outstanding library fines/books are flagged in Exam Hall Ticket & Registrar TC checks.',
              'Fine calculation automatically excludes school holidays.'
            ]}
            reports={['Accession Register', 'Overdue List', 'Fine Collection Sheet', 'Barcode Labels PDF']}
            onAction={showToast}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
