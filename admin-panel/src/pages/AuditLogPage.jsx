import React, { useState } from 'react';
import { ScrollText } from 'lucide-react';

const adminAuditTrailLogs = [];

export function AuditLogPage() {
  const [auditSearch, setAuditSearch] = useState('');

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-teal-700" /> Immutable System Audit Log
          </h2>
          <p className="text-xs text-stone-500">Every create, edit, fee waiver, marks lock, and TC action is cryptographically timestamped</p>
        </div>
        <input
          type="text" value={auditSearch} onChange={e => setAuditSearch(e.target.value)}
          placeholder="Search actor, module, receipt..."
          className="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs w-full sm:w-64 focus:outline-none focus:border-teal-500"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200/80">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] border-b border-stone-200">
            <tr><th className="py-3 px-4">Audit ID</th><th className="py-3 px-4">Timestamp</th><th className="py-3 px-4">User / Actor</th><th className="py-3 px-4">Module</th><th className="py-3 px-4">Action Detail</th><th className="py-3 px-4">IP</th></tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {adminAuditTrailLogs
              .filter(l =>
                !auditSearch.trim() ||
                l.actor.toLowerCase().includes(auditSearch.toLowerCase()) ||
                l.module.toLowerCase().includes(auditSearch.toLowerCase()) ||
                l.detail.toLowerCase().includes(auditSearch.toLowerCase())
              )
              .map(l => (
                <tr key={l.id} className="hover:bg-stone-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-stone-900">{l.id}</td>
                  <td className="py-3 px-4 text-stone-500 whitespace-nowrap">{l.time}</td>
                  <td className="py-3 px-4 font-semibold text-stone-900">{l.actor}</td>
                  <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">{l.module}</span></td>
                  <td className="py-3 px-4 text-stone-700">{l.detail}</td>
                  <td className="py-3 px-4 font-mono text-stone-400">{l.ip}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
