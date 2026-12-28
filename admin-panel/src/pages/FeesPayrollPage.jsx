import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Banknote,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  IndianRupee,
  Lock,
  Printer,
  Receipt,
  Search,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchAcademicOverview } from '../services/classesApi';
import {
  collectStudentFee,
  fetchFeeLedger,
  fetchFeeReceipts,
  fetchPayrollRegister,
  releaseStaffSalary,
  voidFeeReceipt
} from '../services/feesPayrollApi';

const PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'NetBanking', 'Cheque'];
const SALARY_MODES = ['NEFT', 'Bank Transfer', 'UPI', 'Cheque', 'Cash'];

function formatInr(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

function buildPassbookEntries(studentRow, receipts = [], selectedYear = null) {
  if (!studentRow) return [];
  const entries = [];
  let runningBalance = Number(studentRow.netAnnual || 0);

  const demandBreakdown = [
    `Class Fee ${formatInr(studentRow.classAnnual)}`,
    studentRow.transportAnnual > 0
      ? `${studentRow.transportMode || 'Transport'} +${formatInr(studentRow.transportAnnual)}`
      : null,
    studentRow.concessionAnnual > 0
      ? `${studentRow.category || 'Concession'} -${formatInr(studentRow.concessionAnnual)}`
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
    title: `Annual Fee Assessment (${studentRow.billingCycle})`,
    subtext: demandBreakdown || 'Class & facility fee demand for session',
    debit: Number(studentRow.netAnnual || 0),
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
        rc.transactionRef ? `Ref: ${rc.transactionRef}` : null,
        `By ${rc.collectedByName || 'Staff'}`,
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

export function FeesPayrollPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuerySearch = (searchParams.get('search') || '').trim();
  const { showAlert, confirmAction } = useAlertConfirm();
  const { selectedYear, selectedYearId } = useFinancialYear();

  const [tab, setTab] = useState('ledger');
  const [classes, setClasses] = useState([]);

  // Ledger state
  const [ledgerRows, setLedgerRows] = useState([]);
  const [ledgerStats, setLedgerStats] = useState({
    totalStudents: 0,
    paidCount: 0,
    dueCount: 0,
    totalCollected: 0,
    totalReceipts: 0
  });
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerLimit, setLedgerLimit] = useState(10);
  const [ledgerPag, setLedgerPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [ledgerSearch, setLedgerSearch] = useState(initialQuerySearch);
  const [ledgerAppliedSearch, setLedgerAppliedSearch] = useState(initialQuerySearch);
  const [ledgerStatus, setLedgerStatus] = useState('All');
  const [ledgerClassId, setLedgerClassId] = useState('All');
  const [ledgerSection, setLedgerSection] = useState('All');
  const [ledgerLoading, setLedgerLoading] = useState(false);

  // Receipts log state
  const [receiptRows, setReceiptRows] = useState([]);
  const [receiptPage, setReceiptPage] = useState(1);
  const [receiptPag, setReceiptPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [receiptSearch, setReceiptSearch] = useState('');
  const [receiptAppliedSearch, setReceiptAppliedSearch] = useState('');
  const [receiptsLoading, setReceiptsLoading] = useState(false);

  // Payroll state
  const [payrollMonth, setPayrollMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [payrollRows, setPayrollRows] = useState([]);
  const [payrollStats, setPayrollStats] = useState({
    totalStaff: 0,
    paidCount: 0,
    pendingCount: 0,
    totalDisbursed: 0
  });
  const [payrollPage, setPayrollPage] = useState(1);
  const [payrollPag, setPayrollPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [payrollSearch, setPayrollSearch] = useState('');
  const [payrollAppliedSearch, setPayrollAppliedSearch] = useState('');
  const [payrollStatus, setPayrollStatus] = useState('All');
  const [payrollLoading, setPayrollLoading] = useState(false);

  // Collect Fee Modal
  const [collectTarget, setCollectTarget] = useState(null);
  const [selectedPeriods, setSelectedPeriods] = useState([]);
  const [collectForm, setCollectForm] = useState({
    baseAmount: 0,
    lateFee: 0,
    extraDiscount: 0,
    paymentMode: 'UPI',
    transactionRef: '',
    remarks: ''
  });
  const [collecting, setCollecting] = useState(false);

  // Print Receipt / Payslip / Passbook preview modal
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [payslipPreview, setPayslipPreview] = useState(null);
  const [passbookStudent, setPassbookStudent] = useState(null);
  const [passbookReceipts, setPassbookReceipts] = useState([]);
  const [passbookLoading, setPassbookLoading] = useState(false);
  const autoPassbookDoneRef = useRef(false);

  // Pay Salary Modal
  const [payTarget, setPayTarget] = useState(null);
  const [payForm, setPayForm] = useState({
    grossSalary: 0,
    bonus: 0,
    deductions: 0,
    paymentMode: 'NEFT',
    utrNo: '',
    notes: ''
  });
  const [payingSalary, setPayingSalary] = useState(false);

  useEffect(() => {
    fetchAcademicOverview()
      .then((d) => setClasses(d.classes || []))
      .catch(() => {});
  }, []);

  async function openPassbookModal(row) {
    if (!row || !selectedYearId) return;
    setPassbookStudent(row);
    setPassbookReceipts([]);
    setPassbookLoading(true);
    try {
      const res = await fetchFeeReceipts({
        financialYearId: selectedYearId,
        studentId: row.studentId,
        page: 1,
        limit: 50
      });
      setPassbookReceipts(res.data || []);
    } catch (err) {
      showAlert(err.message || 'Failed to load student passbook', 'error');
    } finally {
      setPassbookLoading(false);
    }
  }

  useEffect(() => {
    const q = (searchParams.get('search') || '').trim();
    if (q) {
      setTab('ledger');
      setLedgerSearch(q);
      setLedgerAppliedSearch(q);
      setLedgerPage(1);
      autoPassbookDoneRef.current = false;
    }
  }, [searchParams]);

  useEffect(() => {
    if (
      searchParams.get('passbook') === '1' &&
      !autoPassbookDoneRef.current &&
      !ledgerLoading &&
      ledgerRows.length > 0 &&
      ledgerAppliedSearch
    ) {
      autoPassbookDoneRef.current = true;
      openPassbookModal(ledgerRows[0]);
    }
  }, [searchParams, ledgerLoading, ledgerRows, ledgerAppliedSearch]);

  // Debounce searches
  useEffect(() => {
    const t = setTimeout(() => {
      setLedgerPage(1);
      setLedgerAppliedSearch(ledgerSearch.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [ledgerSearch]);

  useEffect(() => {
    const t = setTimeout(() => {
      setReceiptPage(1);
      setReceiptAppliedSearch(receiptSearch.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [receiptSearch]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPayrollPage(1);
      setPayrollAppliedSearch(payrollSearch.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [payrollSearch]);

  async function loadLedger() {
    if (!selectedYearId) return;
    setLedgerLoading(true);
    try {
      const res = await fetchFeeLedger({
        financialYearId: selectedYearId,
        page: ledgerPage,
        limit: ledgerLimit,
        search: ledgerAppliedSearch,
        status: ledgerStatus,
        classId: ledgerClassId,
        sectionName: ledgerSection
      });
      setLedgerRows(res.data || []);
      setLedgerPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      setLedgerStats(res.stats || { totalStudents: 0, paidCount: 0, dueCount: 0, totalCollected: 0, totalReceipts: 0 });
    } catch (err) {
      showAlert(err.message || 'Failed to load student fee ledger', 'error');
    } finally {
      setLedgerLoading(false);
    }
  }

  async function loadReceipts() {
    if (!selectedYearId) return;
    setReceiptsLoading(true);
    try {
      const res = await fetchFeeReceipts({
        financialYearId: selectedYearId,
        page: receiptPage,
        limit: 10,
        search: receiptAppliedSearch
      });
      setReceiptRows(res.data || []);
      setReceiptPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch (err) {
      showAlert(err.message || 'Failed to load receipts', 'error');
    } finally {
      setReceiptsLoading(false);
    }
  }

  async function loadPayroll() {
    if (!selectedYearId) return;
    setPayrollLoading(true);
    try {
      const res = await fetchPayrollRegister({
        financialYearId: selectedYearId,
        month: payrollMonth,
        page: payrollPage,
        limit: 10,
        search: payrollAppliedSearch,
        status: payrollStatus
      });
      setPayrollRows(res.data || []);
      setPayrollPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
      setPayrollStats(res.stats || { totalStaff: 0, paidCount: 0, pendingCount: 0, totalDisbursed: 0 });
    } catch (err) {
      showAlert(err.message || 'Failed to load payroll register', 'error');
    } finally {
      setPayrollLoading(false);
    }
  }

  useEffect(() => {
    loadLedger();
  }, [selectedYearId, ledgerPage, ledgerLimit, ledgerAppliedSearch, ledgerStatus, ledgerClassId, ledgerSection]);

  const selectedClassObj = classes.find((c) => c._id === ledgerClassId);
  const availableSections = selectedClassObj?.sections?.length
    ? selectedClassObj.sections.map((s) => s.name)
    : Array.from(new Set(classes.flatMap((c) => (c.sections || []).map((s) => s.name)))).sort();

  const hasActiveLedgerFilter =
    Boolean(ledgerSearch.trim()) || ledgerClassId !== 'All' || ledgerSection !== 'All' || ledgerStatus !== 'All';

  function resetLedgerFilters() {
    setLedgerSearch('');
    setLedgerAppliedSearch('');
    setLedgerClassId('All');
    setLedgerSection('All');
    setLedgerStatus('All');
    setLedgerPage(1);
  }

  useEffect(() => {
    if (tab === 'receipts') loadReceipts();
  }, [tab, selectedYearId, receiptPage, receiptAppliedSearch]);

  useEffect(() => {
    loadPayroll();
  }, [selectedYearId, payrollMonth, payrollPage, payrollAppliedSearch, payrollStatus]);

  function openCollectModal(row) {
    const defaultPeriods = row.nextDuePeriod ? [row.nextDuePeriod] : [];
    setCollectTarget(row);
    setSelectedPeriods(defaultPeriods);
    setCollectForm({
      baseAmount: (row.installmentAmount || 0) * defaultPeriods.length,
      lateFee: 0,
      extraDiscount: 0,
      paymentMode: 'UPI',
      transactionRef: '',
      remarks: ''
    });
  }

  function togglePeriodSelection(period) {
    if (!collectTarget) return;
    setSelectedPeriods((prev) => {
      const next = prev.includes(period) ? prev.filter((p) => p !== period) : [...prev, period];
      setCollectForm((f) => ({
        ...f,
        baseAmount: (collectTarget.installmentAmount || 0) * next.length
      }));
      return next;
    });
  }

  async function handleCollectSubmit(e) {
    e.preventDefault();
    if (!collectTarget || selectedPeriods.length === 0) {
      showAlert('Select at least one pending month/installment.', 'warning');
      return;
    }

    setCollecting(true);
    try {
      const res = await collectStudentFee({
        financialYearId: selectedYearId,
        studentId: collectTarget.studentId,
        periodLabels: selectedPeriods,
        baseAmount: Number(collectForm.baseAmount || 0),
        lateFee: Number(collectForm.lateFee || 0),
        extraDiscount: Number(collectForm.extraDiscount || 0),
        paymentMode: collectForm.paymentMode,
        transactionRef: collectForm.transactionRef.trim(),
        remarks: collectForm.remarks.trim()
      });
      showAlert(res.message || 'Fee collected!', 'success');
      setCollectTarget(null);
      setReceiptPreview(res.data);
      await loadLedger();
      if (tab === 'receipts') await loadReceipts();
    } catch (err) {
      showAlert(err.message || 'Fee collection failed', 'error');
    } finally {
      setCollecting(false);
    }
  }

  async function handleVoidReceipt(rcp) {
    const ok = await confirmAction({
      title: `Void Receipt ${rcp.receiptNo}?`,
      message: `Cancel receipt ${rcp.receiptNo} (${formatInr(rcp.netPaid)} for ${rcp.studentName}) and reopen those installments as Due?`,
      confirmText: 'Void Receipt',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await voidFeeReceipt(rcp._id);
      showAlert(`Voided ${rcp.receiptNo}.`, 'success');
      await loadReceipts();
      await loadLedger();
    } catch (err) {
      showAlert(err.message || 'Failed to void receipt', 'error');
    }
  }

  function openPaySalaryModal(emp) {
    setPayTarget(emp);
    setPayForm({
      grossSalary: emp.grossSalary || 0,
      bonus: 0,
      deductions: 0,
      paymentMode: 'NEFT',
      utrNo: '',
      notes: ''
    });
  }

  async function handleReleaseSalarySubmit(e) {
    e.preventDefault();
    if (!payTarget || !selectedYearId) return;

    setPayingSalary(true);
    try {
      const res = await releaseStaffSalary({
        financialYearId: selectedYearId,
        staffId: payTarget.staffId,
        month: payrollMonth,
        grossSalary: Number(payForm.grossSalary || 0),
        bonus: Number(payForm.bonus || 0),
        deductions: Number(payForm.deductions || 0),
        paymentMode: payForm.paymentMode,
        utrNo: payForm.utrNo.trim(),
        notes: payForm.notes.trim()
      });
      showAlert(res.message || 'Salary released!', 'success');
      setPayTarget(null);
      await loadPayroll();
    } catch (err) {
      showAlert(err.message || 'Failed to release salary', 'error');
    } finally {
      setPayingSalary(false);
    }
  }

  if (!selectedYear) {
    return (
      <div className="bento-card p-10 rounded-[26px] text-center space-y-3">
        <CalendarDays className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="text-base font-display font-extrabold text-stone-900">No Financial Year Selected</h2>
        <p className="text-xs text-stone-500">Create a Financial Year first in `/calendar` to manage fee collection & payroll.</p>
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white text-xs font-bold cursor-pointer"
        >
          Go to Calendar &amp; Setup FY &rarr;
        </button>
      </div>
    );
  }

  const collectNetPreview = Math.max(
    0,
    Number(collectForm.baseAmount || 0) +
      Number(collectForm.lateFee || 0) -
      Number(collectForm.extraDiscount || 0)
  );
  const salaryNetPreview = Math.max(
    0,
    Number(payForm.grossSalary || 0) + Number(payForm.bonus || 0) - Number(payForm.deductions || 0)
  );

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Total Collected (FY {selectedYear.label})</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">
            {formatInr(ledgerStats.totalCollected)}
          </p>
          <span className="text-[11px] text-stone-400">{ledgerStats.totalReceipts} Receipt(s)</span>
        </div>

        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Students Full Fee Paid</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
            {ledgerStats.paidCount} / {ledgerStats.totalStudents}
          </p>
          <span className="text-[11px] text-stone-400">FY {selectedYear.label} clear</span>
        </div>

        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Students Due / Partial</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">
            {ledgerStats.dueCount} Students
          </p>
          <span className="text-[11px] text-stone-400">Installments pending</span>
        </div>

        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Salary Disbursed ({payrollMonth})</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
            {formatInr(payrollStats.totalDisbursed)}
          </p>
          <span className="text-[11px] text-teal-700 font-semibold">
            {payrollStats.paidCount} / {payrollStats.totalStaff} Staff Paid
          </span>
        </div>
      </div>

      {/* Tab Switcher + FY Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-stone-200/80 shadow-2xs w-fit">
          {[
            { id: 'ledger', label: `Student Fee Ledger (${ledgerStats.totalStudents})`, icon: IndianRupee },
            { id: 'receipts', label: `Receipts Log (${ledgerStats.totalReceipts})`, icon: Receipt },
            { id: 'payroll', label: `HR Staff Salary (${payrollStats.totalStaff})`, icon: Banknote }
          ].map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                tab === t.id ? 'bg-[#0F2A26] text-white shadow-xs' : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <t.icon className={`w-3.5 h-3.5 ${tab === t.id ? 'text-teal-300' : 'text-stone-400'}`} />
              {t.label}
            </button>
          ))}
        </div>

        {selectedYear.isLocked && (
          <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> FY {selectedYear.label} Locked (Read-Only)
          </span>
        )}
      </div>

      {/* TAB 1: STUDENT FEE LEDGER */}
      {tab === 'ledger' && (
        <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">
                Student Fee Ledger &amp; Installment Collection
              </h3>
              <p className="text-xs text-stone-500">
                Auto-calculated from Class Slabs, Bus/Hostel Slabs &amp; Concessions in `/fee-setup`.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-full bg-stone-100 text-stone-700 font-bold">
                Showing {ledgerRows.length} of {ledgerPag.total} student(s)
              </span>
              {hasActiveLedgerFilter && (
                <button
                  type="button"
                  onClick={resetLedgerFilters}
                  className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold hover:bg-rose-100 cursor-pointer inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Scalable Search & Filter Toolbar for 1000+ Students */}
          <div className="p-3 rounded-2xl bg-stone-50/90 border border-stone-200/80 flex flex-wrap items-center gap-2.5 text-xs">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                placeholder="Search by Student Name, Admission No, Parent, Mobile or Roll #..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-stone-200 focus:outline-none focus:border-teal-600"
              />
              {ledgerSearch && (
                <button
                  type="button"
                  onClick={() => setLedgerSearch('')}
                  title="Clear search"
                  className="absolute right-2.5 top-2.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={ledgerClassId}
              onChange={(e) => {
                setLedgerClassId(e.target.value);
                setLedgerSection('All');
                setLedgerPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-white border border-stone-200 font-semibold"
            >
              <option value="All">All Classes</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={ledgerSection}
              onChange={(e) => {
                setLedgerSection(e.target.value);
                setLedgerPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-white border border-stone-200 font-semibold"
            >
              <option value="All">All Sections</option>
              {availableSections.map((sec) => (
                <option key={sec} value={sec}>
                  Sec {sec}
                </option>
              ))}
            </select>

            <div className="flex bg-stone-200/60 p-1 rounded-xl">
              {['All', 'Pending', 'Partial', 'Paid'].map((lf) => (
                <button
                  type="button"
                  key={lf}
                  onClick={() => {
                    setLedgerStatus(lf);
                    setLedgerPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                    ledgerStatus === lf ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'
                  }`}
                >
                  {lf}
                </button>
              ))}
            </div>

            <select
              value={ledgerLimit}
              onChange={(e) => {
                setLedgerLimit(Number(e.target.value));
                setLedgerPage(1);
              }}
              title="Rows per page"
              className="px-2.5 py-2 rounded-xl bg-white border border-stone-200 font-semibold"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          {ledgerLoading ? (
            <div className="py-10 text-center text-xs text-stone-500">Loading fee ledger...</div>
          ) : ledgerRows.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No students found for FY {selectedYear.label}.
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[920px]">
              <thead>
                <tr className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
                  <th className="py-3 px-4">Student &amp; Class</th>
                  <th className="py-3 px-3">Fee Structure</th>
                  <th className="py-3 px-3">Installment Status ({ledgerRows[0]?.billingCycle})</th>
                  <th className="py-3 px-3 text-right">Paid / Due</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {ledgerRows.map((row) => (
                  <tr key={row.studentId} className="hover:bg-stone-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-stone-900">
                        {row.name}{' '}
                        <span className="text-[11px] font-semibold text-teal-800">
                          ({row.className}-{row.sectionName})
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {row.admissionNo} • {row.guardianName} ({row.phone})
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-stone-800">
                        {row.netAnnual > 0 ? `${formatInr(row.netAnnual)} / yr` : 'Slab Not Set'}
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {row.installmentAmount > 0 ? `${formatInr(row.installmentAmount)} / installment` : 'Set in /fee-setup'}
                        {row.transportAnnual > 0 ? ` • +${row.transportMode}` : ''}
                        {row.concessionAnnual > 0 ? ` • -${formatInr(row.concessionAnnual)} (${row.category})` : ''}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      {row.paidPeriods.length > 0 && (
                        <div className="text-[11px] text-teal-800 font-semibold">
                          Paid: {row.paidPeriods.join(', ')}
                        </div>
                      )}
                      {row.nextDuePeriod ? (
                        <div className="text-[11px] text-orange-700 font-bold">
                          Next Due: {row.nextDuePeriod}{' '}
                          {row.pendingPeriods.length > 1 ? `(+${row.pendingPeriods.length - 1} more)` : ''}
                        </div>
                      ) : (
                        <div className="text-[11px] text-emerald-700 font-bold">All periods cleared</div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <div className="font-bold text-teal-700">{formatInr(row.paidTotal)}</div>
                      <div className="text-[11px] text-stone-500">Bal: {formatInr(row.balanceDue)}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          row.feeStatus === 'Paid'
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : row.feeStatus === 'Partial'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {row.feeStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openPassbookModal(row)}
                          className="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="View Date-Wise Fee Passbook"
                        >
                          <BookOpen className="w-3 h-3" />
                          Passbook
                        </button>
                        {row.latestReceipt && (
                          <button
                            type="button"
                            onClick={() => setReceiptPreview(row.latestReceipt)}
                            className="px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold cursor-pointer"
                            title="View Latest Receipt"
                          >
                            {row.latestReceipt.receiptNo}
                          </button>
                        )}
                        {!selectedYear.isLocked && row.pendingPeriods.length > 0 && (
                          <button
                            type="button"
                            onClick={() => openCollectModal(row)}
                            className="px-3 py-1.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CreditCard className="w-3 h-3 text-teal-300" />
                            Collect Fee
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Server-Side Pagination */}
          {ledgerRows.length > 0 && (
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
              <span>
                Page {ledgerPag.page} of {ledgerPag.totalPages} ({ledgerPag.total} total)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!ledgerPag.hasPrev}
                  onClick={() => setLedgerPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={!ledgerPag.hasNext}
                  onClick={() => setLedgerPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RECEIPTS LOG */}
      {tab === 'receipts' && (
        <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">
                Fee Collection Receipts Log (FY {selectedYear.label})
              </h3>
              <p className="text-xs text-stone-500">
                Every receipt tracks who collected it (Accountant / Super Admin), mode &amp; installments.
              </p>
            </div>
            <div className="relative text-xs">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={receiptSearch}
                onChange={(e) => setReceiptSearch(e.target.value)}
                placeholder="Search receipt #, student, Adm #..."
                className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 w-56 focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          {receiptsLoading ? (
            <div className="py-10 text-center text-xs text-stone-500">Loading receipts...</div>
          ) : receiptRows.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No fee receipts generated yet for FY {selectedYear.label}.
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[840px]">
              <thead>
                <tr className="bg-stone-50 text-stone-500 border-y border-stone-200 uppercase text-[11px]">
                  <th className="py-3 px-4">Receipt # &amp; Date</th>
                  <th className="py-3 px-3">Student</th>
                  <th className="py-3 px-3">Periods Paid</th>
                  <th className="py-3 px-3">Mode</th>
                  <th className="py-3 px-3">Collected By</th>
                  <th className="py-3 px-3 text-right">Net Paid</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {receiptRows.map((rcp) => (
                  <tr key={rcp._id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-stone-900">{rcp.receiptNo}</div>
                      <div className="text-[10px] text-stone-400">
                        {new Date(rcp.paidAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-stone-900">{rcp.studentName}</div>
                      <div className="text-[11px] text-stone-500">
                        {rcp.admissionNo} • {rcp.className}-{rcp.sectionName}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-teal-800">
                      {(rcp.periodLabels || []).join(', ')}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-stone-800">{rcp.paymentMode}</span>
                      {rcp.transactionRef && (
                        <span className="block text-[10px] font-mono text-stone-400">{rcp.transactionRef}</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-stone-800">{rcp.collectedByName}</div>
                      <div className="text-[10px] uppercase text-stone-400">{rcp.collectedByRole}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-teal-700">
                      {formatInr(rcp.netPaid)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setReceiptPreview(rcp)}
                          className="px-2.5 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Printer className="w-3 h-3" /> Print
                        </button>
                        {!selectedYear.isLocked && (
                          <button
                            type="button"
                            onClick={() => handleVoidReceipt(rcp)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Void Receipt"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {receiptRows.length > 0 && (
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
              <span>
                Page {receiptPag.page} of {receiptPag.totalPages} ({receiptPag.total} receipts)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!receiptPag.hasPrev}
                  onClick={() => setReceiptPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={!receiptPag.hasNext}
                  onClick={() => setReceiptPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: HR STAFF SALARY PAYROLL */}
      {tab === 'payroll' && (
        <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900">
                Staff Salary Disbursement Register ({payrollMonth})
              </h3>
              <p className="text-xs text-stone-500">
                Active staff &amp; faculty pulled from `/staff`; release monthly salary &amp; print payslips.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="month"
                value={payrollMonth}
                onChange={(e) => {
                  setPayrollMonth(e.target.value);
                  setPayrollPage(1);
                }}
                className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-bold"
              />

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={payrollSearch}
                  onChange={(e) => setPayrollSearch(e.target.value)}
                  placeholder="Search staff, EMP ID..."
                  className="pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 w-44 focus:outline-none focus:bg-white"
                />
              </div>

              <div className="flex bg-stone-100 p-1 rounded-xl">
                {['All', 'Paid', 'Pending'].map((sf) => (
                  <button
                    type="button"
                    key={sf}
                    onClick={() => {
                      setPayrollStatus(sf);
                      setPayrollPage(1);
                    }}
                    className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                      payrollStatus === sf ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'
                    }`}
                  >
                    {sf}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {payrollLoading ? (
            <div className="py-10 text-center text-xs text-stone-500">Loading payroll register...</div>
          ) : payrollRows.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No active staff found matching your filter.
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[840px]">
              <thead>
                <tr className="bg-stone-50 text-stone-500 border-y border-stone-200/80 uppercase text-[11px]">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Gross / Adj</th>
                  <th className="py-3 px-4">Net Payable</th>
                  <th className="py-3 px-4">Bank Ref / Released By</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {payrollRows.map((emp) => (
                  <tr key={emp.staffId} className="hover:bg-stone-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-stone-900">{emp.name}</div>
                      <div className="text-[11px] text-stone-500">
                        {emp.empCode} • {emp.dept} ({emp.role})
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div>{formatInr(emp.grossSalary)}</div>
                      {(emp.deductions > 0 || emp.bonus > 0) && (
                        <span className="block text-[10px] text-stone-400">
                          +{formatInr(emp.bonus)} / -{formatInr(emp.deductions)}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-stone-900">{formatInr(emp.netPay)}</td>
                    <td className="py-3.5 px-4 text-stone-600 text-[11px]">
                      {emp.status === 'Paid' ? (
                        <>
                          <span className="font-mono">{emp.utrNo}</span>
                          <span className="block text-stone-400">
                            {emp.paymentMode} • By {emp.paidByName}
                          </span>
                        </>
                      ) : (
                        <span className="text-stone-400">Not disbursed yet</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          emp.status === 'Paid'
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {emp.status === 'Pending' ? (
                        !selectedYear.isLocked && (
                          <button
                            type="button"
                            onClick={() => openPaySalaryModal(emp)}
                            className="px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Release Salary
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPayslipPreview(emp)}
                          className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Printer className="w-3 h-3" /> Payslip
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {payrollRows.length > 0 && (
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
              <span>
                Page {payrollPag.page} of {payrollPag.totalPages} ({payrollPag.total} staff)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!payrollPag.hasPrev}
                  onClick={() => setPayrollPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={!payrollPag.hasNext}
                  onClick={() => setPayrollPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal 1: Collect Student Fee */}
      {collectTarget && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-extrabold text-stone-900">
                  Collect Fee — {collectTarget.name} ({collectTarget.admissionNo})
                </h3>
                <p className="text-[11px] text-stone-500">
                  {collectTarget.className}-{collectTarget.sectionName} • {formatInr(collectTarget.installmentAmount)} per installment
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCollectTarget(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCollectSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1.5">
                  Select Pending Month(s) / Installment(s) *
                </label>
                <div className="flex flex-wrap gap-2 p-3 rounded-2xl bg-stone-50 border border-stone-200">
                  {collectTarget.pendingPeriods.map((p) => {
                    const checked = selectedPeriods.includes(p);
                    return (
                      <button
                        type="button"
                        key={p}
                        onClick={() => togglePeriodSelection(p)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          checked
                            ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                            : 'bg-white text-stone-700 border-stone-200'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Base Amount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={collectForm.baseAmount}
                    onChange={(e) => setCollectForm({ ...collectForm, baseAmount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Late Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={collectForm.lateFee}
                    onChange={(e) => setCollectForm({ ...collectForm, lateFee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Extra Discount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={collectForm.extraDiscount}
                    onChange={(e) => setCollectForm({ ...collectForm, extraDiscount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Payment Mode</label>
                  <select
                    value={collectForm.paymentMode}
                    onChange={(e) => setCollectForm({ ...collectForm, paymentMode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">UPI / Cheque / Ref No.</label>
                  <input
                    type="text"
                    value={collectForm.transactionRef}
                    onChange={(e) => setCollectForm({ ...collectForm, transactionRef: e.target.value })}
                    placeholder="Optional txn ID"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Remarks (Optional)</label>
                <input
                  type="text"
                  value={collectForm.remarks}
                  onChange={(e) => setCollectForm({ ...collectForm, remarks: e.target.value })}
                  placeholder="Optional counter note..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 flex items-center justify-between">
                <span className="font-bold text-teal-900">Net Payable Amount</span>
                <span className="text-lg font-display font-extrabold text-teal-900">
                  {formatInr(collectNetPreview)}
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCollectTarget(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={collecting || selectedPeriods.length === 0}
                  className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {collecting ? 'Generating Receipt...' : 'Confirm & Issue Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Receipt Print Preview */}
      {receiptPreview && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-md shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                Fee Receipt • {receiptPreview.receiptNo}
              </h3>
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Student</span>
                <strong className="text-stone-900">
                  {receiptPreview.studentName} ({receiptPreview.admissionNo})
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Class</span>
                <strong className="text-stone-900">
                  {receiptPreview.className}-{receiptPreview.sectionName}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Periods Paid</span>
                <strong className="text-teal-800">{(receiptPreview.periodLabels || []).join(', ')}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Base / Late / Disc</span>
                <span>
                  {formatInr(receiptPreview.baseAmount)} / +{formatInr(receiptPreview.lateFee)} / -{formatInr(receiptPreview.extraDiscount)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-100 text-sm">
                <span className="font-bold text-stone-900">Total Paid ({receiptPreview.paymentMode})</span>
                <strong className="font-display font-extrabold text-teal-800">
                  {formatInr(receiptPreview.netPaid)}
                </strong>
              </div>
              <div className="flex justify-between text-[11px] text-stone-500">
                <span>Collected By</span>
                <span>
                  {receiptPreview.collectedByName} ({receiptPreview.collectedByRole})
                </span>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptPreview(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Release Staff Salary */}
      {payTarget && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-md shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-extrabold text-stone-900">
                  Release Salary — {payTarget.name}
                </h3>
                <p className="text-[11px] text-stone-500">
                  {payTarget.empCode} • {payTarget.dept} • Month {payrollMonth}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReleaseSalarySubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Gross (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={payForm.grossSalary}
                    onChange={(e) => setPayForm({ ...payForm, grossSalary: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Bonus (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={payForm.bonus}
                    onChange={(e) => setPayForm({ ...payForm, bonus: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">PF / TDS (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={payForm.deductions}
                    onChange={(e) => setPayForm({ ...payForm, deductions: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mode</label>
                  <select
                    value={payForm.paymentMode}
                    onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white"
                  >
                    {SALARY_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">UTR / Ref No.</label>
                  <input
                    type="text"
                    value={payForm.utrNo}
                    onChange={(e) => setPayForm({ ...payForm, utrNo: e.target.value })}
                    placeholder="Auto if blank"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 flex items-center justify-between">
                <span className="font-bold text-teal-900">Net Salary Payable</span>
                <span className="text-lg font-display font-extrabold text-teal-900">
                  {formatInr(salaryNetPreview)}
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPayTarget(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={payingSalary}
                  className="px-5 py-2 rounded-xl bg-teal-700 text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {payingSalary ? 'Disbursing...' : 'Release Salary'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Payslip Preview */}
      {payslipPreview && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-md shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                Salary Slip • {payslipPreview.month}
              </h3>
              <button
                type="button"
                onClick={() => setPayslipPreview(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Employee</span>
                <strong className="text-stone-900">
                  {payslipPreview.name} ({payslipPreview.empCode})
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Department</span>
                <span>{payslipPreview.dept}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Gross / Bonus / Deductions</span>
                <span>
                  {formatInr(payslipPreview.grossSalary)} / +{formatInr(payslipPreview.bonus)} / -{formatInr(payslipPreview.deductions)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-100 text-sm">
                <span className="font-bold text-stone-900">Net Paid ({payslipPreview.paymentMode})</span>
                <strong className="font-display font-extrabold text-teal-800">
                  {formatInr(payslipPreview.netPay)}
                </strong>
              </div>
              <div className="flex justify-between text-[11px] text-stone-500">
                <span>UTR / Ref</span>
                <span className="font-mono">{payslipPreview.utrNo}</span>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setPayslipPreview(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 5: Student Fee Passbook / Statement */}
      {passbookStudent && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <style>{`
            @media print {
              body * { visibility: hidden !important; }
              #student-fee-passbook-printable, #student-fee-passbook-printable * { visibility: visible !important; }
              #student-fee-passbook-printable {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
                box-shadow: none !important;
                border: none !important;
              }
            }
          `}</style>
          <div
            id="student-fee-passbook-printable"
            className="bg-white rounded-[26px] w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#0F2A26] text-white flex items-center justify-between gap-4">
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-teal-300 font-bold">
                  Student Fee Passbook &bull; FY {selectedYear.label}
                </div>
                <h3 className="text-base font-display font-extrabold">
                  {passbookStudent.name} ({passbookStudent.admissionNo})
                </h3>
                <p className="text-xs text-teal-100/80">
                  {passbookStudent.className}-{passbookStudent.sectionName} (Roll #{passbookStudent.rollNo || '—'}) • Guardian:{' '}
                  {passbookStudent.guardianName} ({passbookStudent.phone})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPassbookStudent(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Passbook Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">Annual Net Fee</span>
                  <strong className="text-base font-display font-extrabold text-stone-900">
                    {formatInr(passbookStudent.netAnnual)}
                  </strong>
                </div>
                <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200">
                  <span className="text-[10px] uppercase font-bold text-teal-700 block">Total Paid (Credit)</span>
                  <strong className="text-base font-display font-extrabold text-teal-800">
                    {formatInr(passbookStudent.paidTotal)}
                  </strong>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200">
                  <span className="text-[10px] uppercase font-bold text-amber-800 block">Balance Due</span>
                  <strong className="text-base font-display font-extrabold text-amber-900">
                    {formatInr(passbookStudent.balanceDue)}
                  </strong>
                </div>
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">Installments</span>
                  <strong className="text-sm font-display font-extrabold text-stone-900">
                    {passbookStudent.paidPeriods?.length || 0} / {passbookStudent.periods?.length || 0} Paid
                  </strong>
                </div>
              </div>

              {passbookLoading ? (
                <div className="py-10 text-center text-xs text-stone-500">Loading passbook entries...</div>
              ) : (
                <div className="border border-stone-200 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[700px]">
                    <thead>
                      <tr className="bg-stone-100 text-stone-600 uppercase text-[10px] border-b border-stone-200">
                        <th className="py-2.5 px-3">Date &amp; Time</th>
                        <th className="py-2.5 px-3">Ref / Receipt #</th>
                        <th className="py-2.5 px-3">Particulars &amp; Mode</th>
                        <th className="py-2.5 px-3 text-right">Debit (Fee)</th>
                        <th className="py-2.5 px-3 text-right">Credit (Paid)</th>
                        <th className="py-2.5 px-3 text-right">Balance Due</th>
                        <th className="py-2.5 px-3 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 tabular-nums">
                      {buildPassbookEntries(passbookStudent, passbookReceipts, selectedYear).map((entry) => (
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
                          <td className="py-3 px-3 text-right">
                            {entry.receipt ? (
                              <button
                                type="button"
                                onClick={() => setReceiptPreview(entry.receipt)}
                                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                                title="View Receipt"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <span className="text-stone-300">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {passbookReceipts.length === 0 && !passbookLoading && (
                <p className="text-[11px] text-stone-500">
                  No fee payments recorded yet in FY {selectedYear.label}. Every payment collected will appear chronologically above with running balance.
                </p>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-stone-100 bg-stone-50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                {!selectedYear.isLocked && passbookStudent.pendingPeriods?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = passbookStudent;
                      setPassbookStudent(null);
                      openCollectModal(target);
                    }}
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
                  className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-teal-300" /> Print Passbook
                </button>
                <button
                  type="button"
                  onClick={() => setPassbookStudent(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 bg-white font-semibold text-stone-700 cursor-pointer"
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
