import React, { useState } from 'react';
import { useAlertConfirm } from '../context/AlertConfirmContext';

export function FeesPayrollPage({ feeLedger = [], salaryPayouts = [], onReleaseSalary }) {
  const { showAlert, confirmAction } = useAlertConfirm();
  const [financeTab, setFinanceTab] = useState('fees');
  const [ledgerFilter, setLedgerFilter] = useState('All');
  const [salaryFilter, setSalaryFilter] = useState('All');

  const handleSendReminder = async (row) => {
    const ok = await confirmAction({
      title: 'Send Overdue Fee Reminder',
      message: `Dispatch UPI/NetBanking fee demand link (${row.amount}) via WhatsApp + DLT SMS to ${row.parent} (${row.phone})?`,
      confirmText: 'Send Reminder',
      cancelText: 'Cancel',
      variant: 'warning'
    });
    if (ok) {
      showAlert(`WhatsApp + SMS Fee Payment Link sent to ${row.parent} (${row.phone})!`, 'success');
    }
  };

  const handleRelease = async (emp) => {
    const ok = await confirmAction({
      title: 'Confirm NEFT Salary Release',
      message: `Disburse net salary ${emp.netPay} via HDFC NEFT to ${emp.name} (${emp.empId}) and trigger automated payslip?`,
      confirmText: 'Release Salary Now',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (ok) {
      onReleaseSalary?.(emp);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Student Fees Paid (Logged)</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">
            {feeLedger.filter(f => f.status === 'Paid').length} Receipts
          </p>
          <span className="text-[11px] text-stone-400">Live fee records will appear here</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Student Fees Unpaid / Due</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">
            {feeLedger.filter(f => f.status === 'Unpaid').length} Defaulters
          </p>
          <span className="text-[11px] text-stone-400">Pending Fee Ledger API</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">HR Staff Salary Disbursed</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
            {salaryPayouts.filter(s => s.status === 'Paid').length} / {salaryPayouts.length} Paid
          </p>
          <span className="text-[11px] text-stone-400">NEFT Transfers</span>
        </div>
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Salary Pending / On Hold</span>
          <p className="text-2xl font-display font-extrabold text-amber-700 mt-1">
            {salaryPayouts.filter(s => s.status !== 'Paid').length} Staff
          </p>
          <span className="text-[11px] text-stone-400">Pending Payroll API</span>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-stone-200/80 shadow-2xs w-fit">
        <button
          onClick={() => setFinanceTab('fees')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            financeTab === 'fees' ? 'bg-[#0F2A26] text-white shadow-xs' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          Student Fees: Paid vs Unpaid ({feeLedger.length})
        </button>
        <button
          onClick={() => setFinanceTab('payroll')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            financeTab === 'payroll' ? 'bg-[#0F2A26] text-white shadow-xs' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          HR Staff Salary Payouts ({salaryPayouts.length})
        </button>
      </div>

      {financeTab === 'fees' && (
        <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">Student Fee Paid & Unpaid Defaulters Ledger</h3>
              <p className="text-xs text-stone-500">Synced live from Fees & Accounts Panel</p>
            </div>
            <div className="flex bg-stone-100 p-1 rounded-xl">
              {['All', 'Paid', 'Unpaid'].map(lf => (
                <button
                  key={lf}
                  onClick={() => setLedgerFilter(lf)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${ledgerFilter === lf ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'}`}
                >
                  {lf}
                </button>
              ))}
            </div>
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
                <th className="py-3 px-4">Receipt / Invoice</th>
                <th className="py-3 px-4">Student & Class</th>
                <th className="py-3 px-4">Fee Head & Mode</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {feeLedger.filter(r => ledgerFilter === 'All' || r.status === ledgerFilter).map(row => (
                <tr key={row.id} className="hover:bg-stone-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-stone-700">{row.id}<span className="block text-[10px] font-sans text-stone-400">{row.date}</span></td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-stone-900">{row.student} ({row.grade})</div>
                    <div className="text-[11px] text-stone-500">{row.parent} • {row.phone}</div>
                  </td>
                  <td className="py-3.5 px-4">{row.head}<span className="block text-[11px] text-stone-400">{row.mode}</span></td>
                  <td className="py-3.5 px-4 font-bold text-stone-900 tabular-nums">{row.amount}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      row.status === 'Paid' ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {row.status === 'Unpaid' ? (
                      <button
                        onClick={() => handleSendReminder(row)}
                        className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold"
                      >
                        Send Reminder
                      </button>
                    ) : (
                      <button
                        onClick={() => showAlert(`Opened QR Receipt ${row.id} PDF.`, 'info')}
                        className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold"
                      >
                        View Receipt
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {financeTab === 'payroll' && (
        <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">HR & Accounts Staff Salary Disbursement Register</h3>
              <p className="text-xs text-stone-500">Check which teacher/staff received salary vs pending or on compliance hold</p>
            </div>
            <div className="flex bg-stone-100 p-1 rounded-xl">
              {['All', 'Paid', 'Pending', 'On Hold'].map(sf => (
                <button
                  key={sf}
                  onClick={() => setSalaryFilter(sf)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${salaryFilter === sf ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'}`}
                >
                  {sf}
                </button>
              ))}
            </div>
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Gross / Deductions</th>
                <th className="py-3 px-4">Net Payable</th>
                <th className="py-3 px-4">Bank Ref / Note</th>
                <th className="py-3 px-4">Salary Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {salaryPayouts.filter(s => salaryFilter === 'All' || s.status === salaryFilter).map(emp => (
                <tr key={emp.empId} className="hover:bg-stone-50">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-stone-900">{emp.name}</div>
                    <div className="text-[11px] text-stone-500">{emp.empId} • {emp.dept}</div>
                  </td>
                  <td className="py-3.5 px-4 tabular-nums">{emp.gross}<span className="block text-[11px] text-stone-400">PF/TDS: -{emp.deductions}</span></td>
                  <td className="py-3.5 px-4 font-extrabold text-stone-900 tabular-nums">{emp.netPay}</td>
                  <td className="py-3.5 px-4 text-stone-600 font-mono text-[11px]">{emp.utr}<span className="block font-sans text-stone-400">{emp.date}</span></td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      emp.status === 'Paid'
                        ? 'bg-teal-50 text-teal-700 border-teal-200'
                        : emp.status === 'Pending'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {emp.status === 'Pending' ? (
                      <button
                        onClick={() => handleRelease(emp)}
                        className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold"
                      >
                        Release Salary
                      </button>
                    ) : emp.status === 'On Hold' ? (
                      <span className="text-[11px] font-semibold text-rose-600">Verify Docs First</span>
                    ) : (
                      <button
                        onClick={() => showAlert(`Downloaded Dec 2026 Payslip PDF for ${emp.name}.`, 'info')}
                        className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold"
                      >
                        Payslip PDF
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
