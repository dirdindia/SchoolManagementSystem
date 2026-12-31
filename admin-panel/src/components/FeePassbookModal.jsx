import React from 'react';
import { BookOpen, CreditCard, Printer, X } from 'lucide-react';

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export function buildPassbookEntries(summary, receipts = [], selectedYear = null, studentInfo = null) {
  if (!summary) return [];
  const entries = [];
  let runningBalance = Number(summary.netAnnual || 0);

  const demandBreakdown = [
    `Class Fee ${formatInr(summary.classAnnual)}`,
    summary.transportAnnual > 0
      ? `${studentInfo?.transportMode || 'Transport'} +${formatInr(summary.transportAnnual)}`
      : null,
    summary.concessionAnnual > 0
      ? `${studentInfo?.category || 'Concession'} -${formatInr(summary.concessionAnnual)}`
      : null
  ]
    .filter(Boolean)
    .join(' • ');

  entries.push({
    key: 'opening-demand',
    dateLabel: selectedYear?.startDate
      ? new Date(selectedYear.startDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
      : `FY ${selectedYear?.label || ''}`,
    refNo: 'FY-DEMAND',
    title: `Annual Fee Assessment (${summary.billingCycle || 'Quarterly'})`,
    subtext: [
      studentInfo?.classLabel ? `Class ${studentInfo.classLabel}` : null,
      demandBreakdown || 'Class & facility fee demand for session'
    ]
      .filter(Boolean)
      .join(' • '),
    debit: Number(summary.netAnnual || 0),
    credit: 0,
    discount: 0,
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
      title: `Fee Payment — ${(rc.periodLabels || []).join(', ')}`,
      subtext: [
        rc.paymentMode,
        rc.paymentSource === 'Online Portal' || rc.collectedByRole === 'student_portal'
          ? 'Online Portal'
          : null,
        rc.transactionRef ? `Ref: ${rc.transactionRef}` : null,
        `By ${rc.collectedByName || 'Accounts'}`,
        lateFee > 0 ? `Late +${formatInr(lateFee)}` : null,
        extraDiscount > 0 ? `Disc -${formatInr(extraDiscount)}` : null
      ]
        .filter(Boolean)
        .join(' • '),
      debit: lateFee,
      credit: netPaid,
      discount: extraDiscount,
      balance: runningBalance,
      receipt: rc
    });
  }

  return entries;
}

export function FeePassbookModal({
  open = false,
  studentInfo = null,
  summary = null,
  receipts = [],
  schoolProfile = {},
  selectedYear = null,
  loading = false,
  onClose,
  onViewReceipt,
  onCollectNext
}) {
  if (!open || !studentInfo || !summary) return null;

  const sp = schoolProfile || {};
  const cityLine = [sp.address, sp.city, sp.state, sp.pinCode].filter(Boolean).join(', ');
  const affLine = [
    sp.board ? `${sp.board} Affiliated` : '',
    sp.affiliationNo ? `Aff. No: ${sp.affiliationNo}` : '',
    sp.schoolCode ? `School Code: ${sp.schoolCode}` : '',
    sp.udiseCode ? `UDISE: ${sp.udiseCode}` : ''
  ]
    .filter(Boolean)
    .join(' • ');
  const contactLine = [sp.phone ? `Ph: ${sp.phone}` : '', sp.email, sp.website].filter(Boolean).join(' • ');

  const entries = buildPassbookEntries(summary, receipts, selectedYear, studentInfo);
  const generatedAt = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const feeStatus = summary.feeStatus || 'Pending';

  return (
    <div className="fixed inset-0 z-[65] bg-stone-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          body * { visibility: hidden !important; }
          #official-fee-passbook-printable, #official-fee-passbook-printable * {
            visibility: visible !important;
          }
          #official-fee-passbook-printable {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            max-height: none !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: 1px solid #d6d3d1 !important;
            border-radius: 8px !important;
          }
          #official-fee-passbook-printable .passbook-scroll-body {
            max-height: none !important;
            overflow: visible !important;
          }
          .no-print-passbook { display: none !important; }
        }
      `}</style>

      <div
        id="official-fee-passbook-printable"
        className="bg-white rounded-[26px] w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden text-stone-900 my-auto"
      >
        {/* Institutional Letterhead */}
        <div className="bg-gradient-to-r from-[#0F2A26] via-[#133832] to-[#0A1D1A] text-white px-6 py-4 border-b-4 border-amber-400 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 p-1.5 flex items-center justify-center shrink-0">
                <img
                  src={sp.logoUrl || '/school-logo.svg'}
                  alt="School Crest"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-display font-extrabold tracking-tight leading-snug">
                  {sp.name || 'Gurukul International School'}
                </h2>
                {cityLine && <p className="text-[11px] text-teal-100/85 truncate">{cityLine}</p>}
                {affLine && <p className="text-[10px] text-amber-200 font-semibold">{affLine}</p>}
                {contactLine && <p className="text-[10px] text-teal-100/75">{contactLine}</p>}
              </div>
            </div>

            <div className="text-right shrink-0 flex flex-col items-end gap-1.5">
              <button
                type="button"
                onClick={onClose}
                className="no-print-passbook p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Close Passbook"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 rounded-full bg-amber-400 text-[#0F2A26] text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1">
                <BookOpen className="w-3 h-3" /> Official Fee Passbook
              </span>
              <span className="text-[10px] text-teal-100/80">
                Session: {selectedYear?.label ? `FY ${selectedYear.label}` : 'Current'} &bull; {feeStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Passbook Statement Body */}
        <div className="passbook-scroll-body p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
          {/* Student Details Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80">
            <div className="space-y-1">
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Student Name</span>
                <strong className="text-stone-900">
                  {studentInfo.name} ({studentInfo.admissionNo})
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Class &amp; Roll No.</span>
                <strong className="text-stone-900">
                  {studentInfo.classLabel || '—'} (Roll #{studentInfo.rollNo || '—'})
                </strong>
              </div>
            </div>
            <div className="space-y-1 sm:border-l sm:border-stone-200 sm:pl-4">
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Guardian &amp; Contact</span>
                <strong className="text-stone-900">
                  {studentInfo.guardianName || '—'} ({studentInfo.phone || '—'})
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Billing Cycle / Statement Date</span>
                <strong className="text-stone-900">
                  {summary.billingCycle || 'Quarterly'} &bull; {generatedAt}
                </strong>
              </div>
            </div>
          </div>

          {/* 4-Card Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Annual Net Fee</span>
              <strong className="text-base font-display font-extrabold text-stone-900">
                {formatInr(summary.netAnnual)}
              </strong>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200">
              <span className="text-[10px] uppercase font-bold text-teal-700 block">Total Paid (Credit)</span>
              <strong className="text-base font-display font-extrabold text-teal-800">
                {formatInr(summary.paidTotal)}
              </strong>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-amber-800 block">Balance Due</span>
              <strong className="text-base font-display font-extrabold text-amber-900">
                {formatInr(summary.balanceDue)}
              </strong>
            </div>
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Installments</span>
              <strong className="text-sm font-display font-extrabold text-stone-900">
                {summary.paidPeriods?.length || 0} / {summary.periods?.length || 0} Paid
              </strong>
            </div>
          </div>

          {/* Chronological Ledger Table */}
          {loading ? (
            <div className="py-10 text-center text-xs text-stone-500">Loading passbook entries...</div>
          ) : (
            <div className="border border-stone-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead>
                  <tr className="bg-stone-100 text-stone-600 uppercase text-[10px] border-b border-stone-200">
                    <th className="py-2.5 px-3">Date &amp; Time</th>
                    <th className="py-2.5 px-3">Ref / Receipt #</th>
                    <th className="py-2.5 px-3">Particulars &amp; Mode</th>
                    <th className="py-2.5 px-3 text-right">Debit (Fee)</th>
                    <th className="py-2.5 px-3 text-right">Credit (Paid)</th>
                    <th className="py-2.5 px-3 text-right">Balance Due</th>
                    {onViewReceipt && (
                      <th className="py-2.5 px-3 text-right no-print-passbook">Receipt</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 tabular-nums">
                  {entries.map((entry) => (
                    <tr key={entry.key} className="hover:bg-stone-50/80">
                      <td className="py-3 px-3 text-stone-600 whitespace-nowrap">{entry.dateLabel}</td>
                      <td className="py-3 px-3 font-mono font-bold text-stone-800 whitespace-nowrap">
                        {entry.refNo}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-stone-900">{entry.title}</div>
                        <div className="text-[11px] text-stone-500">{entry.subtext}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-rose-700 whitespace-nowrap">
                        {entry.debit > 0 ? `+${formatInr(entry.debit)}` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-teal-700 whitespace-nowrap">
                        {entry.credit > 0 ? `-${formatInr(entry.credit)}` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-display font-extrabold text-stone-900 whitespace-nowrap">
                        {formatInr(entry.balance)}
                      </td>
                      {onViewReceipt && (
                        <td className="py-3 px-3 text-right no-print-passbook">
                          {entry.receipt ? (
                            <button
                              type="button"
                              onClick={() => onViewReceipt(entry.receipt)}
                              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                              title="View Official Receipt"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-stone-300">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Signatory & Seal Footer */}
          <div className="pt-3 border-t border-dashed border-stone-300 flex flex-wrap items-end justify-between gap-4">
            <div className="text-[11px] text-stone-500 space-y-0.5">
              <div>
                <strong>Account Statement Summary:</strong> Generated on {generatedAt}
              </div>
              <div className="text-[10px] text-stone-400">
                * Computer-generated school fee passbook ledger. Contact Accounts Desk for reconciliation queries.
              </div>
            </div>

            <div className="flex items-end gap-4 shrink-0">
              {sp.sealUrl && (
                <img src={sp.sealUrl} alt="School Seal" className="h-12 w-12 object-contain opacity-90" />
              )}
              <div className="text-center min-w-[140px]">
                {sp.signatureUrl ? (
                  <img
                    src={sp.signatureUrl}
                    alt="Authorised Signatory"
                    className="h-9 mx-auto object-contain mb-0.5"
                  />
                ) : (
                  <div className="h-8" />
                )}
                <div className="border-t border-stone-400 pt-1 text-[10px] font-bold text-stone-700">
                  Accounts / Authorised Signatory
                  {sp.principalName ? ` • ${sp.principalName}` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="no-print-passbook px-6 py-3.5 border-t border-stone-100 bg-stone-50 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div>
            {onCollectNext && !selectedYear?.isLocked && (summary.pendingPeriods?.length || 0) > 0 && (
              <button
                type="button"
                onClick={onCollectNext}
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" /> Collect Next Fee
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-teal-300" /> Print Official Passbook
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 bg-white font-semibold text-stone-700 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
