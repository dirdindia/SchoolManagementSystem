import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  Lock,
  Copy,
  Plus,
  Trash2,
  Unlock,
  X
} from 'lucide-react';
import YearEndRolloverModal from '../components/YearEndRolloverModal';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import {
  activateFinancialYear,
  createFinancialYear,
  createHoliday,
  deleteFinancialYear,
  deleteHoliday,
  fetchHolidays,
  toggleLockFinancialYear,
  updateFinancialYear
} from '../services/financialYearApi';

const HOLIDAY_CATEGORIES = ['All', 'Gazetted Holiday', 'Vacation', 'PTM', 'School Event'];

function getDefaultFyForm() {
  const year = new Date().getFullYear();
  const nextShort = String(year + 1).slice(-2);
  return {
    label: `${year}-${nextShort}`,
    startDate: `${year}-04-01`,
    endDate: `${year + 1}-03-31`,
    workingDays: 220,
    isActive: true,
    notes: ''
  };
}

export function CalendarHolidaysPage() {
  const { showAlert, confirmAction } = useAlertConfirm();
  const {
    financialYears,
    selectedYear,
    selectedYearId,
    activeYear,
    loading: fyLoading,
    setSelectedYearId,
    refreshFinancialYears
  } = useFinancialYear();

  // Holiday state for selected FY
  const [holidays, setHolidays] = useState([]);
  const [holidaysLoading, setHolidaysLoading] = useState(false);
  const [holidayFilter, setHolidayFilter] = useState('All');
  const [holidayForm, setHolidayForm] = useState({
    date: '',
    title: '',
    type: 'Gazetted Holiday',
    wings: 'Campus Closed'
  });
  const [addingHoliday, setAddingHoliday] = useState(false);

  // Create / Edit FY & Rollover Modal state
  const [fyModalOpen, setFyModalOpen] = useState(false);
  const [editingFy, setEditingFy] = useState(null);
  const [fyForm, setFyForm] = useState(getDefaultFyForm);
  const [savingFy, setSavingFy] = useState(false);
  const [rolloverModalOpen, setRolloverModalOpen] = useState(false);

  async function loadHolidays(fyId, category = holidayFilter) {
    if (!fyId) {
      setHolidays([]);
      return;
    }
    setHolidaysLoading(true);
    try {
      const res = await fetchHolidays(fyId, category);
      setHolidays(res.data || []);
    } catch (err) {
      showAlert(err.message || 'Failed to load holidays', 'error');
    } finally {
      setHolidaysLoading(false);
    }
  }

  useEffect(() => {
    loadHolidays(selectedYearId, holidayFilter);
  }, [selectedYearId, holidayFilter]);

  function openCreateFyModal() {
    setEditingFy(null);
    setFyForm(getDefaultFyForm());
    setFyModalOpen(true);
  }

  function openEditFyModal(fy) {
    setEditingFy(fy);
    setFyForm({
      label: fy.label || '',
      startDate: fy.startDate || '',
      endDate: fy.endDate || '',
      workingDays: fy.workingDays || 220,
      isActive: Boolean(fy.isActive),
      notes: fy.notes || ''
    });
    setFyModalOpen(true);
  }

  async function handleFySubmit(e) {
    e.preventDefault();
    if (!fyForm.label.trim() || !fyForm.startDate || !fyForm.endDate) {
      showAlert('Financial Year label, start date, and end date are required.', 'warning');
      return;
    }
    if (fyForm.endDate <= fyForm.startDate) {
      showAlert('End date must be after start date.', 'warning');
      return;
    }

    setSavingFy(true);
    try {
      const payload = {
        label: fyForm.label.trim(),
        startDate: fyForm.startDate,
        endDate: fyForm.endDate,
        workingDays: Number(fyForm.workingDays) || 220,
        isActive: Boolean(fyForm.isActive),
        notes: fyForm.notes.trim()
      };

      let savedId = editingFy?._id || '';
      if (editingFy) {
        const res = await updateFinancialYear(editingFy._id, payload);
        savedId = res.data?._id || editingFy._id;
        showAlert(`Updated Financial Year ${payload.label}.`, 'success');
      } else {
        const res = await createFinancialYear(payload);
        savedId = res.data?._id || '';
        showAlert(res.message || `Created Financial Year ${payload.label}.`, 'success');
      }
      setFyModalOpen(false);
      await refreshFinancialYears(savedId);
    } catch (err) {
      showAlert(err.message || 'Could not save Financial Year', 'error');
    } finally {
      setSavingFy(false);
    }
  }

  async function handleActivateFy(fy) {
    const ok = await confirmAction({
      title: `Activate FY ${fy.label}?`,
      message: `Set "${fy.label}" as the current active Financial Year for admissions, fees, and daily operations?`,
      confirmText: 'Set Active',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    try {
      const res = await activateFinancialYear(fy._id);
      showAlert(res.message || `FY ${fy.label} activated.`, 'success');
      await refreshFinancialYears(fy._id);
    } catch (err) {
      showAlert(err.message || 'Failed to activate Financial Year', 'error');
    }
  }

  async function handleToggleLockFy(fy) {
    const ok = await confirmAction({
      title: fy.isLocked ? `Unlock FY ${fy.label}?` : `Lock FY ${fy.label}?`,
      message: fy.isLocked
        ? `Unlocking "${fy.label}" allows editing holidays and session records again.`
        : `Locking "${fy.label}" prevents accidental edits or deletions to this year's calendar and data (Read-Only mode).`,
      confirmText: fy.isLocked ? 'Unlock' : 'Lock Year',
      cancelText: 'Cancel',
      variant: 'warning'
    });
    if (!ok) return;

    try {
      const res = await toggleLockFinancialYear(fy._id);
      showAlert(res.message || 'Financial Year lock updated.', 'success');
      await refreshFinancialYears(fy._id);
    } catch (err) {
      showAlert(err.message || 'Failed to toggle lock', 'error');
    }
  }

  async function handleDeleteFy(fy) {
    const ok = await confirmAction({
      title: `Delete FY ${fy.label}?`,
      message: `Remove "${fy.label}" and all holidays inside it? This cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteFinancialYear(fy._id);
      showAlert(`Deleted Financial Year ${fy.label}.`, 'success');
      await refreshFinancialYears();
    } catch (err) {
      showAlert(err.message || 'Failed to delete Financial Year', 'error');
    }
  }

  async function handlePublishHoliday(e) {
    e.preventDefault();
    if (!selectedYearId) {
      showAlert('Create or select a Financial Year first.', 'warning');
      return;
    }
    if (!holidayForm.date.trim() || !holidayForm.title.trim()) {
      showAlert('Holiday date and title are required.', 'warning');
      return;
    }

    setAddingHoliday(true);
    try {
      await createHoliday(selectedYearId, {
        date: holidayForm.date.trim(),
        title: holidayForm.title.trim(),
        type: holidayForm.type,
        wings: holidayForm.wings.trim() || 'Campus Closed'
      });
      showAlert(`Added "${holidayForm.title}" to FY ${selectedYear?.label} calendar.`, 'success');
      setHolidayForm({ date: '', title: '', type: 'Gazetted Holiday', wings: 'Campus Closed' });
      await loadHolidays(selectedYearId, holidayFilter);
    } catch (err) {
      showAlert(err.message || 'Failed to add holiday', 'error');
    } finally {
      setAddingHoliday(false);
    }
  }

  async function handleDeleteHoliday(item) {
    const ok = await confirmAction({
      title: 'Delete Holiday Entry',
      message: `Remove "${item.title}" (${item.date}) from FY ${selectedYear?.label}?`,
      confirmText: 'Remove',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteHoliday(selectedYearId, item._id);
      showAlert('Holiday entry removed.', 'success');
      await loadHolidays(selectedYearId, holidayFilter);
    } catch (err) {
      showAlert(err.message || 'Failed to remove holiday', 'error');
    }
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Active Financial Session</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
            {activeYear ? `FY ${activeYear.label}` : 'Not Set'}
          </p>
          <span className="text-[11px] font-semibold text-teal-700">
            {activeYear
              ? `${activeYear.startDate} to ${activeYear.endDate} • ${activeYear.workingDays} Working Days`
              : 'Create your first Financial Year below'}
          </span>
        </div>

        <div className="bento-card p-5 rounded-[24px]">
          <span className="text-xs font-medium text-stone-500">Currently Viewing Session</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">
            {selectedYear ? `FY ${selectedYear.label}` : '—'}
          </p>
          <span className="text-[11px] text-stone-500">
            {selectedYear
              ? selectedYear.isLocked
                ? 'Status: Locked (Read-Only)'
                : 'Status: Open for Operations'
              : 'Switch anytime from top header'}
          </span>
        </div>

        <div className="bento-card p-5 rounded-[24px] flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium text-stone-500">
              Holidays in {selectedYear ? `FY ${selectedYear.label}` : 'Session'}
            </span>
            <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
              {holidays.length} {holidays.length === 1 ? 'Date' : 'Dates'}
            </p>
          </div>
          <span className="text-[11px] text-stone-500">Synced per Financial Year</span>
        </div>
      </div>

      {/* Section 1: Financial / Academic Year Manager */}
      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900">
              Financial & Academic Years Master
            </h2>
            <p className="text-xs text-stone-500">
              Create sessions (e.g. 2026-27), set the active working year, or lock completed years to protect old records.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRolloverModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold shrink-0 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              Clone / Rollover FY Setup
            </button>
            <button
              type="button"
              onClick={openCreateFyModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Financial Year
            </button>
          </div>
        </div>

        {fyLoading ? (
          <div className="py-8 text-center text-xs text-stone-500">Loading financial years...</div>
        ) : financialYears.length === 0 ? (
          <div className="py-10 text-center space-y-2 border border-dashed border-stone-200 rounded-2xl">
            <CalendarDays className="w-8 h-8 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-700">No Financial Years configured yet</p>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Click <span className="font-semibold text-stone-800">Create Financial Year</span> to start your first session (for example <span className="font-mono">2026-27</span> from <span className="font-mono">2026-04-01</span> to <span className="font-mono">2027-03-31</span>).
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {financialYears.map((fy) => {
              const isViewing = fy._id === selectedYearId;
              return (
                <div
                  key={fy._id}
                  onClick={() => setSelectedYearId(fy._id)}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-3 ${
                    isViewing
                      ? 'bg-teal-50/40 border-teal-400 shadow-xs'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-display font-extrabold text-stone-900">
                        FY {fy.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {fy.isActive && (
                          <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        )}
                        {fy.isLocked && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Locked
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-stone-600">
                      {fy.startDate} to {fy.endDate} • {fy.workingDays} Working Days
                    </p>
                    {fy.notes && <p className="text-[11px] text-stone-500">{fy.notes}</p>}
                  </div>

                  <div
                    className="pt-2.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1.5">
                      {!fy.isActive && (
                        <button
                          type="button"
                          onClick={() => handleActivateFy(fy)}
                          className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-bold cursor-pointer"
                        >
                          Set Active
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleLockFy(fy)}
                        className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {fy.isLocked ? (
                          <>
                            <Unlock className="w-3 h-3" /> Unlock
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Lock
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {!fy.isLocked && (
                        <button
                          type="button"
                          onClick={() => openEditFyModal(fy)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                          title="Edit Year"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {!fy.isActive && !fy.isLocked && (
                        <button
                          type="button"
                          onClick={() => handleDeleteFy(fy)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete Year"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Holiday & Event Calendar for Selected FY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handlePublishHoliday} className="lg:col-span-4 bento-card p-6 rounded-[26px] space-y-3.5 h-fit text-xs">
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-teal-700" /> Add Holiday / School Event
          </h3>

          {selectedYear?.isLocked && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              FY {selectedYear.label} is Locked. Unlock it to add or delete holidays.
            </div>
          )}

          {!selectedYear && (
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-600 text-[11px]">
              Create a Financial Year first to add holidays for that session.
            </div>
          )}

          <div>
            <label className="font-semibold text-stone-700 block mb-1">Date / Range *</label>
            <input
              required
              disabled={!selectedYear || selectedYear.isLocked}
              type="text"
              value={holidayForm.date}
              onChange={(e) => setHolidayForm({ ...holidayForm, date: e.target.value })}
              placeholder="e.g. 2026-08-15 or 20-25 Oct 2026"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:bg-white focus:border-teal-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label className="font-semibold text-stone-700 block mb-1">Holiday / Event Name *</label>
            <input
              required
              disabled={!selectedYear || selectedYear.isLocked}
              type="text"
              value={holidayForm.title}
              onChange={(e) => setHolidayForm({ ...holidayForm, title: e.target.value })}
              placeholder="e.g. Independence Day Celebration"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:bg-white focus:border-teal-500 disabled:opacity-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Category</label>
              <select
                disabled={!selectedYear || selectedYear.isLocked}
                value={holidayForm.type}
                onChange={(e) => setHolidayForm({ ...holidayForm, type: e.target.value })}
                className="w-full px-2.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none disabled:opacity-50"
              >
                <option value="Gazetted Holiday">Gazetted Holiday</option>
                <option value="Vacation">Vacation Break</option>
                <option value="PTM">PTM Day</option>
                <option value="School Event">School Event</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Applicable Wings</label>
              <input
                disabled={!selectedYear || selectedYear.isLocked}
                type="text"
                value={holidayForm.wings}
                onChange={(e) => setHolidayForm({ ...holidayForm, wings: e.target.value })}
                className="w-full px-2.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedYear || selectedYear.isLocked || addingHoliday}
            className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold disabled:opacity-50 cursor-pointer"
          >
            {addingHoliday ? 'Saving...' : '+ Publish to Session Calendar'}
          </button>
        </form>

        <div className="lg:col-span-8 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-display font-extrabold text-stone-900">
              Academic Calendar & Official Holidays {selectedYear ? `(FY ${selectedYear.label})` : ''}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {HOLIDAY_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setHolidayFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    holidayFilter === cat
                      ? 'bg-[#0F2A26] text-white border-[#0F2A26]'
                      : 'bg-stone-50 text-stone-600 border-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {!selectedYear ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No Financial Year selected. Create a Financial Year above to manage holidays.
            </div>
          ) : holidaysLoading ? (
            <div className="py-10 text-center text-xs text-stone-500">Loading calendar holidays...</div>
          ) : holidays.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-500">
              No holidays or events recorded yet for FY {selectedYear.label}.
            </div>
          ) : (
            <div className="space-y-2.5">
              {holidays.map((h) => (
                <div
                  key={h._id}
                  className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 font-bold text-teal-800 whitespace-nowrap">
                      {h.date}
                    </span>
                    <div>
                      <strong className="text-stone-900 block">{h.title}</strong>
                      <span className="text-[11px] text-stone-500">{h.wings}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border w-fit ${
                        h.type.includes('Holiday')
                          ? 'bg-orange-50 text-orange-800 border-orange-200'
                          : h.type.includes('Vacation')
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {h.type}
                    </span>
                    {!selectedYear.isLocked && (
                      <button
                        type="button"
                        onClick={() => handleDeleteHoliday(h)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Remove Holiday"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Financial Year Modal */}
      {fyModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-md shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                {editingFy ? `Edit Financial Year ${editingFy.label}` : 'Create Financial Year'}
              </h3>
              <button
                type="button"
                onClick={() => setFyModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFySubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Session Label *</label>
                  <input
                    type="text"
                    required
                    value={fyForm.label}
                    onChange={(e) => setFyForm({ ...fyForm, label: e.target.value })}
                    placeholder="2026-27"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Working Days</label>
                  <input
                    type="number"
                    min={1}
                    max={366}
                    value={fyForm.workingDays}
                    onChange={(e) => setFyForm({ ...fyForm, workingDays: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={fyForm.startDate}
                    onChange={(e) => setFyForm({ ...fyForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={fyForm.endDate}
                    onChange={(e) => setFyForm({ ...fyForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={fyForm.notes}
                  onChange={(e) => setFyForm({ ...fyForm, notes: e.target.value })}
                  placeholder="e.g. CBSE Academic Session 2026-27"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                />
              </div>

              {!editingFy && (
                <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fyForm.isActive}
                    onChange={(e) => setFyForm({ ...fyForm, isActive: e.target.checked })}
                    className="rounded accent-stone-900"
                  />
                  Set as Active Financial Year immediately
                </label>
              )}

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFyModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFy}
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingFy ? 'Saving...' : editingFy ? 'Save Changes' : 'Create Year'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <YearEndRolloverModal
        open={rolloverModalOpen}
        onClose={() => setRolloverModalOpen(false)}
        initialTab="clone"
        onCompleted={() => refreshFinancialYears(selectedYearId)}
      />
    </div>
  );
}
