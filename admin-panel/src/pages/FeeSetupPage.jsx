import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bus,
  CalendarDays,
  CheckCircle2,
  Copy,
  Edit3,
  IndianRupee,
  Layers,
  Lock,
  Percent,
  Plus,
  Save,
  Trash2,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import {
  copyFeeSetupFromYear,
  deleteClassFeeSlab,
  fetchFeeSetup,
  saveClassFeeSlabs,
  saveFeeSetupConfig
} from '../services/feeSetupApi';

const BILLING_CYCLES = [
  { value: 'Monthly', label: 'Monthly (12 Installments)', divisor: 12 },
  { value: 'Quarterly', label: 'Quarterly (4 Installments)', divisor: 4 },
  { value: 'Half-Yearly', label: 'Half-Yearly (2 Installments)', divisor: 2 },
  { value: 'Annual', label: 'Annual (1 Installment)', divisor: 1 }
];

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function FeeSetupPage() {
  const navigate = useNavigate();
  const { showAlert, confirmAction } = useAlertConfirm();
  const { financialYears, selectedYear, selectedYearId } = useFinancialYear();

  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState([]);
  const [slabs, setSlabs] = useState([]);
  const [wingFilter, setWingFilter] = useState('All');

  // Config state
  const [config, setConfig] = useState({
    billingCycle: 'Quarterly',
    dueDayOfPeriod: 10,
    graceDays: 5,
    lateFeePerDay: 0,
    lateFeeFlat: 0,
    concessions: [],
    transportSlabs: []
  });
  const [newConcession, setNewConcession] = useState({
    name: '',
    discountType: 'Percent',
    value: '',
    notes: ''
  });
  const [newTransport, setNewTransport] = useState({
    name: '',
    type: 'School Bus',
    annualFee: '',
    notes: ''
  });
  const [savingConfig, setSavingConfig] = useState(false);

  // Copy from FY state
  const [copySourceId, setCopySourceId] = useState('');
  const [copying, setCopying] = useState(false);

  // Slab Modal state
  const [slabModalOpen, setSlabModalOpen] = useState(false);
  const [slabForm, setSlabForm] = useState({
    classIds: [],
    tuitionAnnual: 0,
    annualCharges: 0,
    examFee: 0,
    otherFee: 0,
    admissionFeeOneTime: 0,
    notes: ''
  });
  const [savingSlab, setSavingSlab] = useState(false);

  async function loadFeeSetup(fyId) {
    if (!fyId) return;
    setLoading(true);
    try {
      const res = await fetchFeeSetup(fyId);
      setClasses(res.data?.classes || []);
      setSlabs(res.data?.slabs || []);
      if (res.data?.config) {
        setConfig({
          billingCycle: res.data.config.billingCycle || 'Quarterly',
          dueDayOfPeriod: res.data.config.dueDayOfPeriod ?? 10,
          graceDays: res.data.config.graceDays ?? 5,
          lateFeePerDay: res.data.config.lateFeePerDay ?? 0,
          lateFeeFlat: res.data.config.lateFeeFlat ?? 0,
          concessions: res.data.config.concessions || [],
          transportSlabs: res.data.config.transportSlabs || []
        });
      }
    } catch (err) {
      showAlert(err.message || 'Failed to load fee setup', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeeSetup(selectedYearId);
  }, [selectedYearId]);

  const slabByClassId = useMemo(
    () => new Map(slabs.map((s) => [String(s.classId), s])),
    [slabs]
  );

  const cycleMeta =
    BILLING_CYCLES.find((b) => b.value === config.billingCycle) || BILLING_CYCLES[1];

  async function saveConfigPayload(successMsg, nextConfig = config) {
    if (!selectedYearId) return false;
    setSavingConfig(true);
    try {
      const res = await saveFeeSetupConfig({
        financialYearId: selectedYearId,
        billingCycle: nextConfig.billingCycle,
        dueDayOfPeriod: Number(nextConfig.dueDayOfPeriod) || 10,
        graceDays: Number(nextConfig.graceDays) || 0,
        lateFeePerDay: Number(nextConfig.lateFeePerDay) || 0,
        lateFeeFlat: Number(nextConfig.lateFeeFlat) || 0,
        concessions: nextConfig.concessions,
        transportSlabs: nextConfig.transportSlabs
      });
      showAlert(successMsg || res.message || 'Fee settings saved!', 'success');
      await loadFeeSetup(selectedYearId);
      return true;
    } catch (err) {
      showAlert(err.message || 'Could not save billing & transport rules', 'error');
      return false;
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleAddConcession() {
    if (!newConcession.name.trim() || newConcession.value === '') {
      showAlert('Concession name and discount value are required.', 'warning');
      return;
    }
    const val = Number(newConcession.value);
    if (Number.isNaN(val) || val < 0) {
      showAlert('Enter a valid non-negative discount value.', 'warning');
      return;
    }
    if (newConcession.discountType === 'Percent' && val > 100) {
      showAlert('Percentage discount cannot exceed 100%.', 'warning');
      return;
    }
    const cleanName = newConcession.name.trim();
    if (config.concessions.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
      showAlert(`Concession rule "${cleanName}" already exists.`, 'warning');
      return;
    }
    const nextConfig = {
      ...config,
      concessions: [
        ...config.concessions,
        {
          name: cleanName,
          discountType: newConcession.discountType,
          value: val,
          notes: newConcession.notes.trim()
        }
      ]
    };
    setConfig(nextConfig);
    setNewConcession({ name: '', discountType: 'Percent', value: '', notes: '' });
    await saveConfigPayload(`Added concession rule "${cleanName}".`, nextConfig);
  }

  async function handleRemoveConcession(idx) {
    const nextConfig = {
      ...config,
      concessions: config.concessions.filter((_, i) => i !== idx)
    };
    setConfig(nextConfig);
    await saveConfigPayload('Removed concession rule.', nextConfig);
  }

  async function handleAddTransportSlab() {
    if (!newTransport.name.trim() || newTransport.annualFee === '') {
      showAlert('Route / Zone name and annual fee are required.', 'warning');
      return;
    }
    const fee = Number(newTransport.annualFee);
    if (Number.isNaN(fee) || fee < 0) {
      showAlert('Enter a valid non-negative annual fee.', 'warning');
      return;
    }
    const cleanName = newTransport.name.trim();
    if (
      config.transportSlabs.some(
        (ts) => ts.type === newTransport.type && ts.name.toLowerCase() === cleanName.toLowerCase()
      )
    ) {
      showAlert(`${newTransport.type} slab "${cleanName}" already exists.`, 'warning');
      return;
    }
    const nextConfig = {
      ...config,
      transportSlabs: [
        ...config.transportSlabs,
        {
          name: cleanName,
          type: newTransport.type,
          annualFee: fee,
          notes: newTransport.notes.trim()
        }
      ]
    };
    setConfig(nextConfig);
    setNewTransport({ name: '', type: 'School Bus', annualFee: '', notes: '' });
    await saveConfigPayload(`Saved "${cleanName}" slab!`, nextConfig);
  }

  async function handleRemoveTransportSlab(idx) {
    const nextConfig = {
      ...config,
      transportSlabs: config.transportSlabs.filter((_, i) => i !== idx)
    };
    setConfig(nextConfig);
    await saveConfigPayload('Removed transport/hostel slab.', nextConfig);
  }

  async function handleSaveConfig(e) {
    e.preventDefault();
    await saveConfigPayload('Billing cycle & concession rules saved!');
  }

  function openSingleClassModal(cls) {
    const existing = slabByClassId.get(String(cls._id));
    setSlabForm({
      classIds: [cls._id],
      tuitionAnnual: existing?.tuitionAnnual ?? 0,
      annualCharges: existing?.annualCharges ?? 0,
      examFee: existing?.examFee ?? 0,
      otherFee: existing?.otherFee ?? 0,
      admissionFeeOneTime: existing?.admissionFeeOneTime ?? 0,
      notes: existing?.notes ?? ''
    });
    setSlabModalOpen(true);
  }

  function openBatchWingModal() {
    const defaultIds = filteredClasses.map((c) => c._id);
    setSlabForm({
      classIds: defaultIds,
      tuitionAnnual: 0,
      annualCharges: 0,
      examFee: 0,
      otherFee: 0,
      admissionFeeOneTime: 0,
      notes: ''
    });
    setSlabModalOpen(true);
  }

  function toggleModalClass(classId) {
    setSlabForm((prev) => {
      const exists = prev.classIds.includes(classId);
      return {
        ...prev,
        classIds: exists
          ? prev.classIds.filter((id) => id !== classId)
          : [...prev.classIds, classId]
      };
    });
  }

  async function handleSaveSlab(e) {
    e.preventDefault();
    if (!selectedYearId || slabForm.classIds.length === 0) {
      showAlert('Select at least one class.', 'warning');
      return;
    }

    setSavingSlab(true);
    try {
      const res = await saveClassFeeSlabs({
        financialYearId: selectedYearId,
        classIds: slabForm.classIds,
        tuitionAnnual: Number(slabForm.tuitionAnnual) || 0,
        annualCharges: Number(slabForm.annualCharges) || 0,
        examFee: Number(slabForm.examFee) || 0,
        otherFee: Number(slabForm.otherFee) || 0,
        admissionFeeOneTime: Number(slabForm.admissionFeeOneTime) || 0,
        notes: slabForm.notes.trim()
      });
      showAlert(res.message || 'Fee slab saved!', 'success');
      setSlabModalOpen(false);
      await loadFeeSetup(selectedYearId);
    } catch (err) {
      showAlert(err.message || 'Could not save fee slab', 'error');
    } finally {
      setSavingSlab(false);
    }
  }

  async function handleClearSlab(slab) {
    const ok = await confirmAction({
      title: `Clear ${slab.className} Fee Slab?`,
      message: `Remove configured fee structure for ${slab.className} in FY ${selectedYear?.label}?`,
      confirmText: 'Clear Slab',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteClassFeeSlab(slab._id);
      showAlert(`Cleared ${slab.className} fee slab.`, 'success');
      await loadFeeSetup(selectedYearId);
    } catch (err) {
      showAlert(err.message || 'Failed to delete fee slab', 'error');
    }
  }

  async function handleCopyFromFy() {
    if (!copySourceId || !selectedYearId) return;
    const src = financialYears.find((f) => f._id === copySourceId);
    const ok = await confirmAction({
      title: `Copy Fee Structure from FY ${src?.label}?`,
      message: `Copy billing rules and missing class fee slabs from FY ${src?.label} into FY ${selectedYear?.label}?`,
      confirmText: 'Copy Fee Setup',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    setCopying(true);
    try {
      const res = await copyFeeSetupFromYear(copySourceId, selectedYearId);
      showAlert(res.message || 'Fee structure copied.', 'success');
      setCopySourceId('');
      await loadFeeSetup(selectedYearId);
    } catch (err) {
      showAlert(err.message || 'Failed to copy fee structure', 'error');
    } finally {
      setCopying(false);
    }
  }

  if (!selectedYear) {
    return (
      <div className="bento-card p-10 rounded-[26px] text-center space-y-3">
        <CalendarDays className="w-8 h-8 text-amber-500 mx-auto" />
        <h2 className="text-base font-display font-extrabold text-stone-900">No Financial Year Configured</h2>
        <p className="text-xs text-stone-500">Create a Financial Year first in `/calendar` to set class-wise fee structures.</p>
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

  const otherYears = financialYears.filter((f) => f._id !== selectedYearId);
  const filteredClasses =
    wingFilter === 'All' ? classes : classes.filter((c) => c.wing === wingFilter);
  const modalTotalPreview =
    Number(slabForm.tuitionAnnual || 0) +
    Number(slabForm.annualCharges || 0) +
    Number(slabForm.examFee || 0) +
    Number(slabForm.otherFee || 0);

  return (
    <div className="space-y-6">
      {/* Header & Copy Bar */}
      <div className="bento-card p-6 rounded-[26px] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-display font-extrabold text-stone-900 flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-teal-700" />
              Master Fee Structure &amp; Billing Rules (FY {selectedYear.label})
            </h2>
            {selectedYear.isLocked && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold inline-flex items-center gap-1">
                <Lock className="w-3 h-3" /> Locked (Read-Only)
              </span>
            )}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Configure Billing Cycle (Monthly / Quarterly), Late Fee Rules, Concessions (Staff Ward / Sibling / RTE), and Class-wise Fee Slabs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {otherYears.length > 0 && !selectedYear.isLocked && (
            <div className="flex items-center gap-1.5">
              <select
                value={copySourceId}
                onChange={(e) => setCopySourceId(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-xl border border-stone-200 bg-white"
              >
                <option value="">Copy from previous FY...</option>
                {otherYears.map((f) => (
                  <option key={f._id} value={f._id}>
                    FY {f.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!copySourceId || copying}
                onClick={handleCopyFromFy}
                className="px-3 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
            </div>
          )}

          {!selectedYear.isLocked && (
            <button
              type="button"
              onClick={openBatchWingModal}
              className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="w-4 h-4 text-teal-300" />
              Bulk Set Class Slabs
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bento-card p-4 rounded-[22px]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Billing Cycle</p>
          <p className="text-xl font-display font-extrabold text-stone-900 mt-1">{config.billingCycle}</p>
          <span className="text-[11px] text-teal-700 font-semibold">{cycleMeta.divisor} Installment(s)/yr</span>
        </div>

        <div className="bento-card p-4 rounded-[22px]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Classes Configured</p>
          <p className="text-xl font-display font-extrabold text-teal-700 mt-1">
            {slabs.length} <span className="text-sm text-stone-400">/ {classes.length}</span>
          </p>
          <span className="text-[11px] text-stone-500">FY {selectedYear.label} slabs</span>
        </div>

        <div className="bento-card p-4 rounded-[22px]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Concession Rules</p>
          <p className="text-xl font-display font-extrabold text-stone-900 mt-1">{config.concessions.length}</p>
          <span className="text-[11px] text-stone-500">Staff Ward, Sibling, RTE, etc.</span>
        </div>

        <div className="bento-card p-4 rounded-[22px]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Late Fee Policy</p>
          <p className="text-xl font-display font-extrabold text-orange-700 mt-1">
            {config.lateFeeFlat > 0
              ? `${formatInr(config.lateFeeFlat)} Flat`
              : config.lateFeePerDay > 0
              ? `${formatInr(config.lateFeePerDay)}/day`
              : 'No Late Fee'}
          </p>
          <span className="text-[11px] text-stone-500">
            Due {config.dueDayOfPeriod}th • {config.graceDays}d grace
          </span>
        </div>
      </div>

      {/* Section 1: Billing Cycle, Late Fee & Concessions */}
      <form onSubmit={handleSaveConfig} className="bento-card p-6 rounded-[26px] space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
          <div>
            <h3 className="text-sm font-display font-extrabold text-stone-900">
              1. Billing Cycle, Late Fee &amp; Concession Rules
            </h3>
            <p className="text-[11px] text-stone-500">
              Controls installment frequency, due dates, late fine and category-based fee discounts.
            </p>
          </div>
          {!selectedYear.isLocked && (
            <button
              type="submit"
              disabled={savingConfig}
              className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-teal-300" />
              {savingConfig ? 'Saving...' : 'Save Billing Rules'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="block font-bold text-stone-700 mb-1">Billing Cycle</label>
            <select
              disabled={selectedYear.isLocked}
              value={config.billingCycle}
              onChange={(e) => setConfig({ ...config, billingCycle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 font-semibold"
            >
              {BILLING_CYCLES.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Due Day (1–28)</label>
            <input
              type="number"
              min={1}
              max={28}
              disabled={selectedYear.isLocked}
              value={config.dueDayOfPeriod}
              onChange={(e) => setConfig({ ...config, dueDayOfPeriod: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Grace Days</label>
            <input
              type="number"
              min={0}
              max={30}
              disabled={selectedYear.isLocked}
              value={config.graceDays}
              onChange={(e) => setConfig({ ...config, graceDays: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Late Fee Flat (₹)</label>
            <input
              type="number"
              min={0}
              disabled={selectedYear.isLocked}
              value={config.lateFeeFlat}
              onChange={(e) => setConfig({ ...config, lateFeeFlat: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">Late Fee / Day (₹)</label>
            <input
              type="number"
              min={0}
              disabled={selectedYear.isLocked}
              value={config.lateFeePerDay}
              onChange={(e) => setConfig({ ...config, lateFeePerDay: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50"
            />
          </div>
        </div>

        {/* Concession Rules */}
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
          <div className="flex items-center gap-1.5 font-bold text-stone-800">
            <Percent className="w-3.5 h-3.5 text-teal-700" />
            Category &amp; Concession Discounts (e.g. Staff Ward, Sibling, RTE)
          </div>

          {config.concessions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.concessions.map((c, idx) => (
                <div
                  key={`${c.name}-${idx}`}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2"
                >
                  <span className="font-bold text-stone-900">{c.name}:</span>
                  <span className="font-bold text-teal-800">
                    {c.discountType === 'Percent' ? `${c.value}% Off` : `${formatInr(c.value)} Off`}
                  </span>
                  {c.notes && <span className="text-stone-400">({c.notes})</span>}
                  {!selectedYear.isLocked && (
                    <button
                      type="button"
                      onClick={() => handleRemoveConcession(idx)}
                      className="text-stone-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {!selectedYear.isLocked && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
              <input
                type="text"
                value={newConcession.name}
                onChange={(e) => setNewConcession({ ...newConcession, name: e.target.value })}
                placeholder="Rule name (e.g. Staff Ward)"
                className="sm:col-span-4 px-3 py-2 rounded-xl bg-white border border-stone-200"
              />
              <select
                value={newConcession.discountType}
                onChange={(e) => setNewConcession({ ...newConcession, discountType: e.target.value })}
                className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-white border border-stone-200"
              >
                <option value="Percent">Percent (%)</option>
                <option value="Flat">Flat (₹)</option>
              </select>
              <input
                type="number"
                min={0}
                value={newConcession.value}
                onChange={(e) => setNewConcession({ ...newConcession, value: e.target.value })}
                placeholder="Value (e.g. 50)"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-stone-200"
              />
              <input
                type="text"
                value={newConcession.notes}
                onChange={(e) => setNewConcession({ ...newConcession, notes: e.target.value })}
                placeholder="Optional note..."
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-stone-200"
              />
              <button
                type="button"
                onClick={handleAddConcession}
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Rule
              </button>
            </div>
          )}
        </div>
      </form>

      {/* Section 2: Class-Wise Fee Slabs */}
      <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-display font-extrabold text-stone-900">
              2. Class-Wise Annual Fee Slabs &amp; {config.billingCycle} Installments
            </h3>
            <p className="text-[11px] text-stone-500">
              Click <strong>Set Fee</strong> on any class or use <strong>Bulk Set Class Slabs</strong> above.
            </p>
          </div>

          <select
            value={wingFilter}
            onChange={(e) => setWingFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-semibold"
          >
            <option value="All">All Wings</option>
            {['Pre-Primary', 'Primary', 'Middle', 'Secondary', 'Senior Secondary'].map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading fee slabs...</div>
        ) : filteredClasses.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No active classes found. Create classes first in `/classes`.
          </div>
        ) : (
          <table className="w-full text-left text-xs min-w-[820px]">
            <thead>
              <tr className="bg-stone-50 text-stone-500 border-y border-stone-200 uppercase text-[11px]">
                <th className="py-3 px-4">Class &amp; Wing</th>
                <th className="py-3 px-3 text-right">Annual Tuition</th>
                <th className="py-3 px-3 text-right">Annual / Lab</th>
                <th className="py-3 px-3 text-right">Exam + Other</th>
                <th className="py-3 px-3 text-right">Total Annual</th>
                <th className="py-3 px-3 text-right">Per {config.billingCycle === 'Monthly' ? 'Month' : config.billingCycle === 'Quarterly' ? 'Quarter' : config.billingCycle === 'Half-Yearly' ? 'Term' : 'Year'}</th>
                <th className="py-3 px-3 text-right">Admission (One-Time)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 tabular-nums">
              {filteredClasses.map((cls) => {
                const slab = slabByClassId.get(String(cls._id));
                const perInstallment = slab
                  ? Math.round(slab.totalAnnual / cycleMeta.divisor)
                  : 0;

                return (
                  <tr key={cls._id} className="hover:bg-stone-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-stone-900 flex items-center gap-1.5">
                        {cls.name}
                        {slab && <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />}
                      </div>
                      <div className="text-[10px] text-stone-400">{cls.wing}</div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold text-stone-800">
                      {slab ? formatInr(slab.tuitionAnnual) : '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right text-stone-600">
                      {slab ? formatInr(slab.annualCharges) : '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right text-stone-600">
                      {slab ? formatInr((slab.examFee || 0) + (slab.otherFee || 0)) : '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-extrabold text-stone-900">
                      {slab ? formatInr(slab.totalAnnual) : <span className="text-stone-400 font-normal">Not Set</span>}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-teal-800">
                      {slab ? formatInr(perInstallment) : '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right text-orange-700 font-semibold">
                      {slab ? formatInr(slab.admissionFeeOneTime) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {!selectedYear.isLocked && (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openSingleClassModal(cls)}
                            className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-teal-50 text-stone-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" /> {slab ? 'Edit' : 'Set Fee'}
                          </button>
                          {slab && (
                            <button
                              type="button"
                              onClick={() => handleClearSlab(slab)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Clear Slab"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Section 3: School Bus (Route/Zone) & Hostel Fee Slabs */}
      <div className="bento-card p-6 rounded-[26px] space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
          <div>
            <h3 className="text-sm font-display font-extrabold text-stone-900 flex items-center gap-2">
              <Bus className="w-4 h-4 text-teal-700" />
              3. School Bus (Route / Distance Zone) &amp; Hostel Fee Slabs
            </h3>
            <p className="text-[11px] text-stone-500">
              Applied only to students opting for <strong>School Bus</strong> or <strong>Hostel</strong> (Self Drop students pay ₹0).
            </p>
          </div>
          {!selectedYear.isLocked && (
            <button
              type="button"
              disabled={savingConfig}
              onClick={() => saveConfigPayload('School Bus & Hostel fee slabs saved!')}
              className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-teal-300" />
              {savingConfig ? 'Saving...' : 'Save Bus & Hostel Fees'}
            </button>
          )}
        </div>

        {config.transportSlabs.length === 0 ? (
          <div className="py-6 text-center text-stone-500 border border-dashed border-stone-200 rounded-2xl">
            No School Bus or Hostel slabs configured yet for FY {selectedYear.label}. Add zones/routes below and click Save.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[640px]">
              <thead>
                <tr className="bg-stone-50 text-stone-500 border-y border-stone-200 uppercase text-[11px]">
                  <th className="py-2.5 px-4">Route / Zone Name</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Annual Fee</th>
                  <th className="py-2.5 px-3 text-right">Per {config.billingCycle === 'Monthly' ? 'Month' : config.billingCycle === 'Quarterly' ? 'Quarter' : config.billingCycle === 'Half-Yearly' ? 'Term' : 'Year'}</th>
                  <th className="py-2.5 px-3">Notes</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {config.transportSlabs.map((ts, idx) => (
                  <tr key={`${ts.name}-${idx}`}>
                    <td className="py-2.5 px-4 font-bold text-stone-900">{ts.name}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          ts.type === 'Hostel'
                            ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {ts.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-stone-900">
                      {formatInr(ts.annualFee)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-teal-800">
                      {formatInr(Math.round((ts.annualFee || 0) / cycleMeta.divisor))}
                    </td>
                    <td className="py-2.5 px-3 text-stone-500">{ts.notes || '—'}</td>
                    <td className="py-2.5 px-3 text-right">
                      {!selectedYear.isLocked && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTransportSlab(idx)}
                          className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                          title="Remove Slab"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!selectedYear.isLocked && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2">
            <input
              type="text"
              value={newTransport.name}
              onChange={(e) => setNewTransport({ ...newTransport, name: e.target.value })}
              placeholder="e.g. Zone A (0–5 km) or Bus-01"
              className="sm:col-span-4 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            />
            <select
              value={newTransport.type}
              onChange={(e) => setNewTransport({ ...newTransport, type: e.target.value })}
              className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-200"
            >
              <option value="School Bus">School Bus</option>
              <option value="Hostel">Hostel</option>
            </select>
            <input
              type="number"
              min={0}
              value={newTransport.annualFee}
              onChange={(e) => setNewTransport({ ...newTransport, annualFee: e.target.value })}
              placeholder="Annual Fee (₹)"
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            />
            <input
              type="text"
              value={newTransport.notes}
              onChange={(e) => setNewTransport({ ...newTransport, notes: e.target.value })}
              placeholder="Route / pickup note..."
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            />
            <button
              type="button"
              onClick={handleAddTransportSlab}
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Slab
            </button>
          </div>
        )}
      </div>

      {/* Configure Class Fee Slab Modal */}
      {slabModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-2xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-extrabold text-stone-900">
                  Configure Fee Slab — FY {selectedYear.label}
                </h3>
                <p className="text-[11px] text-stone-500">
                  Selected {slabForm.classIds.length} class(es) • Recurring Annual: {formatInr(modalTotalPreview)} ({formatInr(Math.round(modalTotalPreview / cycleMeta.divisor))} / {config.billingCycle})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSlabModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSlab} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1.5">Target Classes *</label>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-stone-50 border border-stone-200 max-h-32 overflow-y-auto">
                  {classes.map((c) => {
                    const checked = slabForm.classIds.includes(c._id);
                    return (
                      <button
                        type="button"
                        key={c._id}
                        onClick={() => toggleModalClass(c._id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          checked
                            ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                            : 'bg-white text-stone-600 border-stone-200'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Annual Tuition Fee (₹) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={slabForm.tuitionAnnual}
                    onChange={(e) => setSlabForm({ ...slabForm, tuitionAnnual: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Annual / Smart Lab &amp; Tech Charges (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={slabForm.annualCharges}
                    onChange={(e) => setSlabForm({ ...slabForm, annualCharges: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Exam Fee (Annual ₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={slabForm.examFee}
                    onChange={(e) => setSlabForm({ ...slabForm, examFee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Other Recurring Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={slabForm.otherFee}
                    onChange={(e) => setSlabForm({ ...slabForm, otherFee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">One-Time Admission Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={slabForm.admissionFeeOneTime}
                    onChange={(e) => setSlabForm({ ...slabForm, admissionFeeOneTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Notes (Optional)</label>
                  <input
                    type="text"
                    value={slabForm.notes}
                    onChange={(e) => setSlabForm({ ...slabForm, notes: e.target.value })}
                    placeholder="e.g. Science Lab included"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSlabModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSlab}
                  className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingSlab ? 'Saving...' : 'Save Fee Slab'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
