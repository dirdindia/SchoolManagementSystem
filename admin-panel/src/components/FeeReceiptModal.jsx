import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen'
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n) {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
}

function amountToWordsInr(num) {
  const n = Math.round(Number(num) || 0);
  if (n <= 0) return 'Rupees Zero Only';
  const parts = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const hundred = Math.floor((n % 1000) / 100);
  const rest = n % 100;

  if (crore) parts.push(`${twoDigitsToWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (hundred) parts.push(`${ONES[hundred]} Hundred`);
  if (rest) parts.push(twoDigitsToWords(rest));
  return `Rupees ${parts.join(' ')} Only`;
}

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export function FeeReceiptModal({ receipt, schoolProfile = {}, yearLabel = '', onClose }) {
  if (!receipt) return null;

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
  const periodsText = (receipt.periodLabels || []).join(', ') || 'Fee Installment';
  const paidDateStr = receipt.paidAt
    ? new Date(receipt.paidAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '—';

  const paymentSource =
    receipt.paymentSource === 'Online Portal' || receipt.collectedByRole === 'student_portal'
      ? 'Online Fee Gateway'
      : 'School Fee Counter';

  return (
    <div className="fixed inset-0 z-[70] bg-stone-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <style>{`
        @media print {
          @page { size: auto; margin: 10mm; }
          body * { visibility: hidden !important; }
          #official-fee-receipt-printable, #official-fee-receipt-printable * {
            visibility: visible !important;
          }
          #official-fee-receipt-printable {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: 1px solid #d6d3d1 !important;
            border-radius: 8px !important;
          }
          .no-print-receipt { display: none !important; }
        }
      `}</style>

      <div className="w-full max-w-2xl my-auto">
        <div
          id="official-fee-receipt-printable"
          className="bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden text-stone-900"
        >
          {/* Institutional Letterhead */}
          <div className="bg-gradient-to-r from-[#0F2A26] via-[#133832] to-[#0A1D1A] text-white px-6 py-5 border-b-4 border-amber-400">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 p-1.5 flex items-center justify-center shrink-0">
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
                  {affLine && <p className="text-[10px] text-amber-200 font-semibold mt-0.5">{affLine}</p>}
                  {contactLine && <p className="text-[10px] text-teal-100/75 mt-0.5">{contactLine}</p>}
                </div>
              </div>

              <div className="text-right shrink-0 flex flex-col items-end gap-1.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="no-print-receipt p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title="Close Receipt"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="px-3 py-1 rounded-full bg-amber-400 text-[#0F2A26] text-[10px] font-extrabold uppercase tracking-wider">
                  Official Fee Receipt
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-bold">
                  <CheckCircle2 className="w-3 h-3" /> PAID
                </span>
              </div>
            </div>
          </div>

          {/* Receipt & Student Info Strip */}
          <div className="p-6 space-y-5 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80">
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Receipt No.</span>
                <strong className="font-mono text-sm text-stone-900">{receipt.receiptNo}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Payment Date</span>
                <strong className="text-stone-900">{paidDateStr}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Session</span>
                <strong className="text-stone-900">{yearLabel ? `FY ${yearLabel}` : 'Academic Session'}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Payment Mode</span>
                <strong className="text-teal-800">{receipt.paymentMode}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border border-stone-200/80 rounded-2xl p-4">
              <div className="space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-stone-500">Student Name</span>
                  <strong className="text-stone-900 text-right">{receipt.studentName}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-stone-500">Admission No.</span>
                  <strong className="font-mono text-stone-900">{receipt.admissionNo}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-stone-500">Class &amp; Section</span>
                  <strong className="text-stone-900">
                    {receipt.className} - {receipt.sectionName}
                  </strong>
                </div>
              </div>

              <div className="space-y-1.5 sm:border-l sm:border-stone-200 sm:pl-4">
                <div className="flex justify-between gap-2">
                  <span className="text-stone-500">Payment Channel</span>
                  <strong className="text-stone-900">{paymentSource}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-stone-500">Transaction / Ref #</span>
                  <strong className="font-mono text-stone-900 truncate">
                    {receipt.transactionRef || 'Counter Cash / Direct'}
                  </strong>
                </div>
                {receipt.gatewayOrderId && (
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">Gateway Order ID</span>
                    <strong className="font-mono text-stone-700">{receipt.gatewayOrderId}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Itemized Particulars Table */}
            <div className="border border-stone-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-stone-100 text-stone-600 uppercase text-[10px] border-b border-stone-200">
                    <th className="py-2.5 px-4 w-12">Sr.</th>
                    <th className="py-2.5 px-4">Fee Particulars &amp; Installment(s)</th>
                    <th className="py-2.5 px-4 text-right">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 tabular-nums">
                  <tr>
                    <td className="py-3 px-4 text-stone-500">01</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-stone-900">Tuition &amp; Composite Fee ({periodsText})</div>
                      <div className="text-[11px] text-stone-500">
                        Includes applicable academic, transport &amp; concession adjustments
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-stone-900">
                      {formatInr(receipt.baseAmount)}
                    </td>
                  </tr>

                  {Number(receipt.lateFee || 0) > 0 && (
                    <tr>
                      <td className="py-2.5 px-4 text-stone-500">02</td>
                      <td className="py-2.5 px-4 font-semibold text-amber-800">Late Fee / Fine Charges</td>
                      <td className="py-2.5 px-4 text-right font-bold text-amber-800">
                        + {formatInr(receipt.lateFee)}
                      </td>
                    </tr>
                  )}

                  {Number(receipt.extraDiscount || 0) > 0 && (
                    <tr>
                      <td className="py-2.5 px-4 text-stone-500">
                        {Number(receipt.lateFee || 0) > 0 ? '03' : '02'}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-teal-800">Additional Fee Concession / Discount</td>
                      <td className="py-2.5 px-4 text-right font-bold text-teal-800">
                        - {formatInr(receipt.extraDiscount)}
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-teal-50/70 border-t-2 border-teal-700/20">
                    <td colSpan={2} className="py-3 px-4 font-display font-extrabold text-sm text-stone-900">
                      Net Amount Received
                    </td>
                    <td className="py-3 px-4 text-right font-display font-extrabold text-base text-teal-900 tabular-nums">
                      {formatInr(receipt.netPaid)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Amount in Words + Remarks */}
            <div className="px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
              <div>
                <span className="text-stone-500">Amount in Words: </span>
                <strong className="text-stone-900">{amountToWordsInr(receipt.netPaid)}</strong>
              </div>
              {receipt.remarks && (
                <div className="text-stone-500 truncate">
                  Note: <span className="text-stone-800 font-medium">{receipt.remarks}</span>
                </div>
              )}
            </div>

            {/* Authorization & Footer */}
            <div className="pt-3 border-t border-dashed border-stone-300 flex flex-wrap items-end justify-between gap-4">
              <div className="text-[11px] text-stone-500 space-y-0.5">
                <div>
                  Issued / Collected By:{' '}
                  <strong className="text-stone-800">
                    {receipt.collectedByName || 'Accounts'} ({receipt.collectedByRole || 'staff'})
                  </strong>
                </div>
                <div className="text-[10px] text-stone-400">
                  * Fees once paid are subject to school refund &amp; withdrawal policy. Computer-generated official voucher.
                </div>
              </div>

              <div className="flex items-end gap-4 shrink-0">
                {sp.sealUrl && (
                  <img src={sp.sealUrl} alt="School Seal" className="h-12 w-12 object-contain opacity-90" />
                )}
                <div className="text-center min-w-[130px]">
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
                    Authorised Signatory
                    {sp.principalName ? ` • ${sp.principalName}` : ''}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons (Hidden on Print) */}
            <div className="no-print-receipt pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4 text-teal-300" /> Print Official Receipt
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 font-semibold text-stone-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
