import React, { useEffect, useState } from 'react';
import {
  BookOpen, Building2, CheckCircle2, Clock, CreditCard, Lock, Printer, Receipt, ShieldCheck, Smartphone, X
} from 'lucide-react';
import { useStudentPortal } from '../context/StudentPortalContext';
import { FeeReceiptModal } from '../components/FeeReceiptModal';
import { FeePassbookModal, buildPassbookEntries } from '../components/FeePassbookModal';
import {
  createStudentFeeOrder,
  fetchStudentFees,
  verifyStudentFeePayment
} from '../services/studentPortalApi';

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

export function StudentFeesView() {
  const { auth, selectedYearId, currentYear, enrollment, student, schoolProfile, notify } = useStudentPortal();
  const [feesData, setFeesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [passbookOpen, setPassbookOpen] = useState(false);

  const [selectedPeriods, setSelectedPeriods] = useState([]);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [upiId, setUpiId] = useState('parent@okaxis');
  const [cardLast4, setCardLast4] = useState('4242');
  const [cardHolder, setCardHolder] = useState('');
  const [bankName, setBankName] = useState('State Bank of India');
  const [payingNow, setPayingNow] = useState(false);

  const loadFees = async () => {
    if (!auth?.token) return;
    setLoading(true);
    try {
      const data = await fetchStudentFees(selectedYearId);
      setFeesData(data);
      const pending = data?.summary?.pendingPeriods || [];
      setSelectedPeriods(pending.length > 0 ? [pending[0]] : []);
    } catch {
      setFeesData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFees();
  }, [auth?.token, selectedYearId]);

  if (loading) {
    return (
      <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center text-xs text-slate-500">
        Loading fee ledger &amp; receipts...
      </div>
    );
  }

  const summary = feesData?.summary;
  const receipts = feesData?.receipts || [];
  const gateway = feesData?.gateway || { providerName: 'School ERP Online Checkout', mode: 'sandbox' };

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

  const entries = buildPassbookEntries(summary, receipts, currentYear, {
    classLabel: enrollment ? `${enrollment.className}-${enrollment.sectionName}` : '',
    transportMode: student?.transportMode,
    category: student?.category
  });
  const pendingPeriods = summary.pendingPeriods || [];
  const payableAmount =
    selectedPeriods.length === 0
      ? 0
      : selectedPeriods.length === pendingPeriods.length
      ? summary.balanceDue
      : Math.min(summary.balanceDue, summary.installmentAmount * selectedPeriods.length);

  const togglePeriod = (period) => {
    setSelectedPeriods((prev) =>
      prev.includes(period) ? prev.filter((p) => p !== period) : [...prev, period]
    );
  };

  const handleStartCheckout = async () => {
    if (!selectedPeriods.length) {
      notify('Please select at least one pending installment to pay.');
      return;
    }
    setCreatingOrder(true);
    try {
      const order = await createStudentFeeOrder({
        financialYearId: currentYear._id,
        periodLabels: selectedPeriods
      });
      setCheckoutOrder(order);
    } catch (err) {
      notify(err.message || 'Unable to initiate online checkout.');
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleConfirmGatewayPayment = async (e) => {
    e.preventDefault();
    if (!checkoutOrder) return;

    const detailsLabel =
      paymentMode === 'UPI'
        ? upiId.trim() || 'UPI QR'
        : paymentMode === 'Card'
        ? `Card •••• ${(cardLast4 || '4242').slice(-4)}`
        : bankName;

    setPayingNow(true);
    try {
      const res = await verifyStudentFeePayment({
        financialYearId: checkoutOrder.financialYearId,
        periodLabels: checkoutOrder.periodLabels,
        orderId: checkoutOrder.orderId,
        orderToken: checkoutOrder.orderToken,
        paymentMode,
        paymentDetailsLabel: detailsLabel
      });
      notify(res.message || 'Fee payment successful!');
      setCheckoutOrder(null);
      await loadFees();
      if (res.data?.receipt) {
        setReceiptPreview(res.data.receipt);
      }
    } catch (err) {
      notify(err.message || 'Payment verification failed.');
    } finally {
      setPayingNow(false);
    }
  };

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

      {/* Period Breakdown & Online Checkout Bar */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-display font-bold text-slate-900">
              Installment Breakdown &amp; Online Fee Pay (FY {currentYear?.label})
            </h3>
            <p className="text-[11px] text-slate-500">
              Select pending installment(s) to pay securely via {gateway.providerName}
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Per Installment: <strong>{formatInr(summary.installmentAmount)}</strong>
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(summary.periods || []).map((period) => {
            const isPaid = (summary.paidPeriods || []).includes(period);
            const isSelected = selectedPeriods.includes(period);
            if (isPaid) {
              return (
                <span
                  key={period}
                  className="px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border-emerald-200"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {period} (Paid)
                </span>
              );
            }
            return (
              <button
                type="button"
                key={period}
                onClick={() => togglePeriod(period)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F2A26] text-white border-[#0F2A26] shadow-xs'
                    : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {period}
              </button>
            );
          })}
        </div>

        {pendingPeriods.length > 0 && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedPeriods([...pendingPeriods])}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Select All Due ({pendingPeriods.length})
              </button>
              <span className="text-slate-600">
                Selected: <strong>{selectedPeriods.length}</strong> &bull; Payable:{' '}
                <strong className="text-emerald-700 text-sm">{formatInr(payableAmount)}</strong>
              </span>
            </div>

            <button
              type="button"
              disabled={creatingOrder || payableAmount <= 0 || currentYear?.isLocked}
              onClick={handleStartCheckout}
              className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
            >
              <CreditCard className="w-4 h-4 text-teal-300" />
              {currentYear?.isLocked
                ? 'FY Locked'
                : creatingOrder
                ? 'Creating Order...'
                : `Pay Online (${formatInr(payableAmount)})`}
            </button>
          </div>
        )}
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
            onClick={() => setPassbookOpen(true)}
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

      {/* Online Payment Gateway Checkout Modal */}
      {checkoutOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmGatewayPayment}
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden text-xs"
          >
            <div className="px-5 py-4 bg-[#0F2A26] text-white flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-teal-300 font-bold">
                  {checkoutOrder.providerName}
                </div>
                <h4 className="text-sm font-display font-extrabold">
                  Order #{checkoutOrder.orderId}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOrder(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student</span>
                  <strong className="text-slate-900">
                    {student?.name} ({student?.admissionNo})
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Installments</span>
                  <strong className="text-teal-800">{checkoutOrder.periodLabels.join(', ')}</strong>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm">
                  <span className="font-bold text-slate-800">Payable Amount</span>
                  <strong className="font-display font-extrabold text-emerald-700">
                    {formatInr(checkoutOrder.amount)}
                  </strong>
                </div>
              </div>

              {checkoutOrder.mode === 'sandbox' && (
                <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    Test Checkout Mode active. Configure live Razorpay/Cashfree keys to switch to live banking.
                  </span>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-2">Choose Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'UPI', label: 'UPI / QR', icon: Smartphone },
                    { id: 'Card', label: 'Debit/Credit', icon: CreditCard },
                    { id: 'NetBanking', label: 'NetBanking', icon: Building2 }
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = paymentMode === m.id;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setPaymentMode(m.id)}
                        className={`py-2.5 px-2 rounded-xl border font-bold inline-flex flex-col items-center gap-1 cursor-pointer ${
                          active
                            ? 'bg-teal-50 text-teal-900 border-teal-500'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {paymentMode === 'UPI' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">UPI ID / VPA</label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okaxis / mobile@upi"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  />
                </div>
              )}

              {paymentMode === 'Card' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder={student?.guardianName || 'Guardian Name'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Test Card Last 4</label>
                    <input
                      type="text"
                      required
                      maxLength={4}
                      value={cardLast4}
                      onChange={(e) => setCardLast4(e.target.value)}
                      placeholder="4242"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono"
                    />
                  </div>
                </div>
              )}

              {paymentMode === 'NetBanking' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Select Bank</label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    {['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={payingNow}
                className="w-full py-3 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-teal-300" />
                {payingNow
                  ? 'Verifying & Issuing Receipt...'
                  : `Confirm & Pay ${formatInr(checkoutOrder.amount)}`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Official Printable Fee Receipt */}
      <FeeReceiptModal
        receipt={receiptPreview}
        schoolProfile={schoolProfile}
        yearLabel={currentYear?.label}
        onClose={() => setReceiptPreview(null)}
      />

      {/* Official Printable Fee Passbook */}
      <FeePassbookModal
        open={passbookOpen}
        studentInfo={{
          name: student?.name,
          admissionNo: student?.admissionNo,
          classLabel: enrollment ? `${enrollment.className}-${enrollment.sectionName}` : '—',
          rollNo: enrollment?.rollNo,
          guardianName: student?.guardianName,
          phone: student?.phone,
          transportMode: student?.transportMode,
          category: student?.category
        }}
        summary={summary}
        receipts={receipts}
        schoolProfile={schoolProfile}
        selectedYear={currentYear}
        loading={loading}
        onClose={() => setPassbookOpen(false)}
        onViewReceipt={(rc) => setReceiptPreview(rc)}
      />
    </div>
  );
}
