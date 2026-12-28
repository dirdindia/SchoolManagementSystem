import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Printer, Receipt, X } from 'lucide-react';

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

function buildPassbookEntries(summary, receipts = [], currentYear = null, enrollment = null) {
  if (!summary) return [];
  const entries = [];
  let runningBalance = Number(summary.netAnnual || 0);

  const breakdown = [
    `Class Fee ${formatInr(summary.classAnnual)}`,
    summary.transportAnnual > 0 ? `Transport +${formatInr(summary.transportAnnual)}` : null,
    summary.concessionAnnual > 0 ? `Concession -${formatInr(summary.concessionAnnual)}` : null
  ]
    .filter(Boolean)
    .join(' • ');

  entries.push({
    key: 'fy-opening',
    dateLabel: currentYear?.startDate
      ? new Date(currentYear.startDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
      : `FY ${currentYear?.label || ''}`,
    refNo: 'FY-DEMAND',
    title: `Annual Fee Assessment (${summary.billingCycle || 'Quarterly'})`,
    subtext: `${enrollment ? `${enrollment.className}-${enrollment.sectionName} • ` : ''}${breakdown}`,
    debit: Number(summary.netAnnual || 0),
    credit: 0,
    balance: runningBalance,
    receipt: null
  });

  const chronological = [...receipts].sort(
    (a, b) => new Date(a.paidAt || a.createdAt) - new Date(b.paidAt || b.createdAt)
  );

  for (const rc of chronological) {
    const lateFee = Number(rc.lateFee || 0);
    const extraDiscount = Number(rc.extraDiscount || 0);
    const netPaid = Number(rc.netPaid || 0);
    runningBalance = Math.max(0, runningBalance + lateFee - (netPaid + extraDiscount));

    entries.push({
      key: rc._id,
      dateLabel: rc.paidAt
        ? new Date(rc.paidAt).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        : '—',
      refNo: rc.receiptNo,
      title: `Fee Paid — ${(rc.periodLabels || []).join(', ')}`,
      subtext: [
        rc.paymentMode,
        rc.transactionRef ? `Ref: ${rc.transactionRef}` : null,
        `Collected by ${rc.collectedByName || 'Accounts'}`,
        lateFee > 0 ? `Late +${formatInr(lateFee)}` : null,
        extraDiscount > 0 ? `Disc -${formatInr(extraDiscount)}` : null
      ]
        .filter(Boolean)
        .join(' • '),
      debit: lateFee,
      credit: netPaid,
      balance: runningBalance,
      receipt: rc
    });
  }

  return entries;
}

export function StudentFeesView({ feesData, loading, currentYear, enrollment, student, schoolProfile }) {
  const [receiptPreview, setReceiptPreview] = useState(null);

  if (loading) {
    return (
      <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center text-xs text-slate-500">
        Loading fee ledger &amp; receipts...
      </div>
    );
  }

  const summary = feesData?.summary;
  const receipts = feesData?.receipts || [];

  if (!summary) {
    return (
      <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center space-y-2">
        <Receipt className="w-8 h-8 text-slate-300 mx-auto" />
        <h3 className="text-sm font-bold text-slate-800">No Fee Record Found</h3>
        <p className="text-xs text-slate-500">
          No active enrollment or fee setup found for FY {currentYear?.label || 'selected session'}.
        </p>
      </div>
    );
  }

  const entries = buildPassbookEntries(summary, receipts, currentYear, enrollment);

  return (
    <div className="space-y-6">
      {/* Fee KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Annual Net Fee</span>
          <div className="text-2xl font-display font-bold text-slate-900 mt-1">
            {formatInr(summary.netAnnual)}
          </div>
          <span className="text-[11px] text-slate-500">
            Cycle: {summary.billingCycle} ({summary.periods?.length || 0} installments)
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Total Paid</span>
          <div className="text-2xl font-display font-bold text-emerald-700 mt-1">
            {formatInr(summary.paidTotal)}
          </div>
          <span className="text-[11px] text-emerald-700">{receipts.length} Receipt(s) Issued</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Balance Due</span>
          <div className="text-2xl font-display font-bold text-amber-700 mt-1">
            {formatInr(summary.balanceDue)}
          </div>
          <span className="text-[11px] text-slate-500">
            {summary.nextDuePeriod ? `Next Due: ${summary.nextDuePeriod}` : 'All dues cleared'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Account Status</span>
          <div className="mt-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                summary.feeStatus === 'Paid'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : summary.feeStatus === 'Partial'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {summary.feeStatus}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 block mt-1.5">
            {summary.paidPeriods?.length || 0} / {summary.periods?.length || 0} Periods Paid
          </span>
        </div>
      </div>

      {/* Period Status Chips */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-display font-bold text-slate-900">
            Installment Breakdown (FY {currentYear?.label})
          </h3>
          <span className="text-xs text-slate-500">
            Per Installment: <strong>{formatInr(summary.installmentAmount)}</strong>
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(summary.periods || []).map((period) => {
            const isPaid = (summary.paidPeriods || []).includes(period);
            return (
              <span
                key={period}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 ${
                  isPaid
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border-amber-200'
                }`}
              >
                {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                {period}
              </span>
            );
          })}
        </div>
      </div>

      {/* Date-Wise Fee Passbook */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-display font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-700" />
              Date-Wise Fee Passbook &amp; Receipts Statement
            </h3>
            <p className="text-xs text-slate-500">
              Chronological record of all payments &amp; running balance for {student?.name} ({student?.admissionNo}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-cyan-800 hover:bg-cyan-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Passbook
          </button>
        </div>

        <table className="w-full text-left text-xs min-w-[680px]">
          <thead>
            <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] border-y border-slate-200">
              <th className="py-3 px-3">Date &amp; Time</th>
              <th className="py-3 px-3">Ref / Receipt #</th>
              <th className="py-3 px-3">Particulars</th>
              <th className="py-3 px-3 text-right">Debit (Fee)</th>
              <th className="py-3 px-3 text-right">Credit (Paid)</th>
              <th className="py-3 px-3 text-right">Balance Due</th>
              <th className="py-3 px-3 text-right">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {entries.map((entry) => (
              <tr key={entry.key} className="hover:bg-slate-50/70">
                <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{entry.dateLabel}</td>
                <td className="py-3 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">{entry.refNo}</td>
                <td className="py-3 px-3">
                  <div className="font-bold text-slate-900">{entry.title}</div>
                  <div className="text-[11px] text-slate-500">{entry.subtext}</div>
                </td>
                <td className="py-3 px-3 text-right font-semibold text-rose-700 whitespace-nowrap">
                  {entry.debit > 0 ? `+${formatInr(entry.debit)}` : '—'}
                </td>
                <td className="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                  {entry.credit > 0 ? `-${formatInr(entry.credit)}` : '—'}
                </td>
                <td className="py-3 px-3 text-right font-display font-extrabold text-slate-900 whitespace-nowrap">
                  {formatInr(entry.balance)}
                </td>
                <td className="py-3 px-3 text-right">
                  {entry.receipt ? (
                    <button
                      type="button"
                      onClick={() => setReceiptPreview(entry.receipt)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3 h-3" /> View
                    </button>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Receipt Preview Modal */}
      {receiptPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-cyan-900 text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-cyan-200 font-bold">
                  {schoolProfile?.name || 'School Fee Receipt'}
                </div>
                <h4 className="text-sm font-display font-extrabold">
                  Receipt #{receiptPreview.receiptNo}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Student</span>
                <strong className="text-slate-900">
                  {receiptPreview.studentName} ({receiptPreview.admissionNo})
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Class</span>
                <strong className="text-slate-900">
                  {receiptPreview.className}-{receiptPreview.sectionName}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span>
                  {receiptPreview.paidAt
                    ? new Date(receiptPreview.paidAt).toLocaleString('en-IN')
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Periods Paid</span>
                <strong className="text-cyan-800">{(receiptPreview.periodLabels || []).join(', ')}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Base / Late / Discount</span>
                <span>
                  {formatInr(receiptPreview.baseAmount)} / +{formatInr(receiptPreview.lateFee)} / -
                  {formatInr(receiptPreview.extraDiscount)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-bold text-slate-900">Total Paid ({receiptPreview.paymentMode})</span>
                <strong className="font-display font-extrabold text-emerald-700">
                  {formatInr(receiptPreview.netPaid)}
                </strong>
              </div>
              {receiptPreview.transactionRef && (
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Transaction Ref</span>
                  <span className="font-mono">{receiptPreview.transactionRef}</span>
                </div>
              )}
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-cyan-800 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Receipt
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptPreview(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
