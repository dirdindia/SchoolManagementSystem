import React, { useState } from 'react';
import { PanelLayout, ModuleScreenFallback } from './components/PanelLayout';
import { inventoryMenuGroups, inventoryAlerts } from './menuConfig';
import { stockItems, initialIndents, assetRegister } from './mockData';

export function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [indents, setIndents] = useState(initialIndents);
  const [search, setSearch] = useState('');
  const [kitStudentId, setKitStudentId] = useState('STU-1001 (Aarav Sharma)');
  const [toast, setToast] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const allItems = inventoryMenuGroups.flatMap(g => g.items.map(i => ({ ...i, group: g.title })));
  const activeItem = allItems.find(i => i.id === activeId) || allItems[0];

  const approveIndent = (id) => {
    setIndents(prev => prev.map(i => (i.id === id ? { ...i, status: 'PO Issued' } : i)));
    notify(`Purchase Order generated for ${id} & forwarded to Accounts.`);
  };

  const filteredStock = stockItems.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) || item.store.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-amber-600 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{toast}</span>
        </div>
      )}

      <PanelLayout
        panelTitle="Inventory & Store"
        port={5186}
        accentColor="amber"
        userName="R. Kulkarni"
        userRole="Store & Purchase Officer"
        menuGroups={inventoryMenuGroups}
        activeId={activeId}
        onSelect={setActiveId}
        alerts={inventoryAlerts}
        quickActionLabel="Export Valuation"
        onQuickAction={() => notify('Stock audit valuation report exported (0 negative stock items).')}
        onNotify={notify}
      >
        {(activeId === 'dashboard' || activeId === 'stock') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-display font-extrabold text-slate-900">Multi-Store Stock Inventory</h2>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search item or store..."
                className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs w-full sm:w-64"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-3 px-2">Item</th><th className="py-3 px-2">Store</th><th className="py-3 px-2">Stock</th><th className="py-3 px-2">Rate</th><th className="py-3 px-2">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStock.map(item => {
                    const isLow = item.stock < item.reorder;
                    return (
                      <tr key={item.id}>
                        <td className="py-3 px-2 font-bold text-slate-900">{item.id} — {item.name}</td>
                        <td className="py-3 px-2">{item.store}</td>
                        <td className="py-3 px-2 font-extrabold">{item.stock} {item.unit}</td>
                        <td className="py-3 px-2">{item.price}</td>
                        <td className="py-3 px-2"><span className={`px-2.5 py-0.5 rounded-full font-bold ${isLow ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>{isLow ? 'Low Stock' : 'In Stock'}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {(activeId === 'indents' || activeId === 'po') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Department Indents & Purchase Orders</h2>
            {indents.map(ind => (
              <div key={ind.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div><p className="text-sm font-bold text-slate-900">{ind.item}</p><p className="text-xs text-slate-500">{ind.id} • {ind.dept} • {ind.value}</p></div>
                {ind.status === 'Pending Approval' ? (
                  <button onClick={() => approveIndent(ind.id)} className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold">Convert to PO</button>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">{ind.status}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {activeId === 'shop' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs max-w-xl space-y-4">
            <h2 className="text-base font-display font-extrabold text-slate-900">Uniform & Book Shop Counter POS</h2>
            <input type="text" value={kitStudentId} onChange={e => setKitStudentId(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold" />
            <button onClick={() => notify(`Uniform + NCERT Kit (₹4,300) billed to ${kitStudentId} & synced with Accounts!`)} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">
              Issue Bundle & Generate Receipt
            </button>
          </div>
        )}

        {(activeId === 'assets' || activeId === 'amc') && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-display font-extrabold text-slate-900">Asset Register & AMC Tracker</h2>
            {assetRegister.map(a => (
              <div key={a.tag} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div><p className="text-sm font-bold">{a.tag} — {a.name}</p><p className="text-xs text-slate-500">Custodian: {a.custodian}</p></div>
                <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold">{a.amcStatus}</span>
              </div>
            ))}
          </div>
        )}

        {!['dashboard', 'stock', 'indents', 'po', 'shop', 'assets', 'amc'].includes(activeId) && (
          <ModuleScreenFallback
            item={activeItem}
            panelName="Inventory & Store"
            rules={[
              'Negative stock is strictly blocked; POs above threshold require Principal approval.',
              'Expired laboratory chemicals cannot be issued.',
              'Asset disposal & write-offs require committee sign-off.'
            ]}
            reports={['Stock Valuation Sheet', 'Department Consumption', 'Uniform Size Demand', 'Asset Register']}
            onAction={notify}
          />
        )}
      </PanelLayout>
    </>
  );
}

export default App;
