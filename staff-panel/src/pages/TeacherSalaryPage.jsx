import React, { useEffect, useState } from 'react';
import { Banknote, ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { fetchMySalaryPayouts } from '../services/staffPortalApi';

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export function TeacherSalaryPage() {
  const { auth, selectedYearId, currentYear } = useStaffPortal();
  const [salaryRows, setSalaryRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [selectedYearId]);

  useEffect(() => {
    if (!auth?.token) return;
    let cancelled = false;
    setLoading(true);
    fetchMySalaryPayouts({ financialYearId: selectedYearId, page, limit: 12 })
      .then((res) => {
        if (cancelled) return;
        setSalaryRows(res.data || []);
        setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      })
      .catch(() => {
        if (!cancelled) setSalaryRows([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [auth?.token, selectedYearId, page]);

  return (
    <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
          <Banknote className="w-4 h-4 text-teal-700" />
          My Monthly Salary &amp; Payslips (FY {currentYear?.label})
        </h3>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-2 rounded-xl bg-[#0F2A26] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5 text-teal-300" /> Print Payslips
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-stone-500">Loading payslips...</div>
      ) : salaryRows.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-500">
          No salary payouts released yet in FY {currentYear?.label}.
        </div>
      ) : (
        <table className="w-full text-left text-xs min-w-[650px]">
          <thead>
            <tr className="bg-stone-50 text-stone-500 uppercase text-[11px] border-y border-stone-200">
              <th className="py-3 px-3">Month</th>
              <th className="py-3 px-3">Mode &amp; UTR</th>
              <th className="py-3 px-3 text-right">Gross</th>
              <th className="py-3 px-3 text-right">Bonus / Ded</th>
              <th className="py-3 px-3 text-right">Net Paid</th>
              <th className="py-3 px-3">Paid By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 tabular-nums">
            {salaryRows.map((s) => (
              <tr key={s._id} className="hover:bg-stone-50/70">
                <td className="py-3 px-3 font-bold text-stone-900">{s.month}</td>
                <td className="py-3 px-3 text-stone-600">
                  {s.paymentMode} &bull; <span className="font-mono">{s.utrNo}</span>
                </td>
                <td className="py-3 px-3 text-right">{formatInr(s.grossSalary)}</td>
                <td className="py-3 px-3 text-right text-stone-500">
                  +{formatInr(s.bonus)} / -{formatInr(s.deductions)}
                </td>
                <td className="py-3 px-3 text-right font-extrabold text-teal-700">{formatInr(s.netPay)}</td>
                <td className="py-3 px-3 text-stone-600">{s.paidByName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pag.totalPages > 1 && (
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
          <span>
            Page {pag.page} of {pag.totalPages} ({pag.total} payouts)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!pag.hasPrev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={!pag.hasNext}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
