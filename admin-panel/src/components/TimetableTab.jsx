import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  Eye,
  Info,
  Lock,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import {
  fetchTimetableWorkspace,
  loadDefaultBellSchedule,
  savePeriodSchedule,
  saveSectionTimetable
} from '../services/classesApi';

const DEFAULT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function TimetableTab({ classes = [] }) {
  const navigate = useNavigate();
  const { showAlert, confirmAction } = useAlertConfirm();
  const { selectedYear, selectedYearId } = useFinancialYear();

  const [loading, setLoading] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [timetables, setTimetables] = useState([]);
  const [allocations, setAllocations] = useState([]);

  // Selected Class & Section
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSectionName, setSelectedSectionName] = useState('');

  // Editable grid map: key = `${day}::${slotNo}` -> subjectId
  const [gridMap, setGridMap] = useState({});
  const [savingGrid, setSavingGrid] = useState(false);

  // Bell schedule & View modals
  const [bellModalOpen, setBellModalOpen] = useState(false);
  const [bellSlots, setBellSlots] = useState([]);
  const [savingBell, setSavingBell] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  async function loadWorkspace(fyId) {
    if (!fyId) return;
    setLoading(true);
    try {
      const res = await fetchTimetableWorkspace(fyId);
      setSchedule(res.data?.schedule || null);
      setTimetables(res.data?.timetables || []);
      setAllocations(res.data?.allocations || []);
    } catch (err) {
      showAlert(err.message || 'Failed to load timetable workspace', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWorkspace(selectedYearId);
  }, [selectedYearId]);

  // Default select first class + first section
  useEffect(() => {
    if (classes.length === 0) return;
    const validClass = classes.find((c) => c._id === selectedClassId) || classes[0];
    if (validClass._id !== selectedClassId) {
      setSelectedClassId(validClass._id);
    }
    const secs = validClass.sections || [];
    const validSec = secs.find((s) => s.name === selectedSectionName) || secs[0];
    if (validSec && validSec.name !== selectedSectionName) {
      setSelectedSectionName(validSec.name);
    } else if (!validSec) {
      setSelectedSectionName('');
    }
  }, [classes, selectedClassId, selectedSectionName]);

  const currentClass = useMemo(
    () => classes.find((c) => c._id === selectedClassId) || null,
    [classes, selectedClassId]
  );

  const currentAllocation = useMemo(
    () =>
      allocations.find(
        (a) =>
          String(a.classId) === String(selectedClassId) &&
          String(a.sectionName).toUpperCase() === String(selectedSectionName).toUpperCase()
      ) || null,
    [allocations, selectedClassId, selectedSectionName]
  );

  const currentSavedTimetable = useMemo(
    () =>
      timetables.find(
        (t) =>
          String(t.classId) === String(selectedClassId) &&
          String(t.sectionName).toUpperCase() === String(selectedSectionName).toUpperCase()
      ) || null,
    [timetables, selectedClassId, selectedSectionName]
  );

  // Sync gridMap whenever selected class/section or saved timetables change
  useEffect(() => {
    const next = {};
    for (const entry of currentSavedTimetable?.entries || []) {
      next[`${entry.day}::${entry.slotNo}`] = String(entry.subjectId);
    }
    setGridMap(next);
  }, [currentSavedTimetable, selectedClassId, selectedSectionName]);

  // Lookup busy teachers in OTHER sections: `${teacherId}::${day}::${slotNo}` -> "Class 9-B"
  const classNameMap = useMemo(
    () => new Map(classes.map((c) => [String(c._id), c.name])),
    [classes]
  );

  const otherBusyMap = useMemo(() => {
    const map = new Map();
    const upperSec = String(selectedSectionName).toUpperCase();
    for (const tt of timetables) {
      if (String(tt.classId) === String(selectedClassId) && tt.sectionName === upperSec) {
        continue;
      }
      const cName = classNameMap.get(String(tt.classId)) || 'Other Class';
      for (const item of tt.entries || []) {
        if (!item.teacherId) continue;
        map.set(`${String(item.teacherId)}::${item.day}::${item.slotNo}`, `${cName}-${tt.sectionName}`);
      }
    }
    return map;
  }, [timetables, selectedClassId, selectedSectionName, classNameMap]);

  const allocatedSubjects = currentAllocation?.subjectTeachers || [];
  const subjectTeacherById = useMemo(
    () => new Map(allocatedSubjects.map((st) => [String(st.subjectId), st])),
    [allocatedSubjects]
  );

  // Count how many periods each subject is placed in current grid
  const placedCounts = useMemo(() => {
    const counts = {};
    for (const subId of Object.values(gridMap)) {
      if (!subId) continue;
      counts[subId] = (counts[subId] || 0) + 1;
    }
    return counts;
  }, [gridMap]);

  async function handleLoadDefaultBell() {
    if (!selectedYearId) return;
    const ok = await confirmAction({
      title: `Load 8-Period Bell Schedule for FY ${selectedYear?.label}?`,
      message: 'Creates standard 8 periods (08:00–13:45) with Recess break. You can customize timings anytime.',
      confirmText: 'Load Bell Schedule',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    setSavingBell(true);
    try {
      const res = await loadDefaultBellSchedule(selectedYearId);
      setSchedule(res.data);
      showAlert(res.message || 'Bell schedule loaded.', 'success');
    } catch (err) {
      showAlert(err.message || 'Failed to load bell schedule', 'error');
    } finally {
      setSavingBell(false);
    }
  }

  function openBellEditor() {
    const existing = schedule?.slots || [];
    setBellSlots(
      existing.length > 0
        ? existing.map((s) => ({ ...s }))
        : [
            { slotNo: 1, label: 'Period 1', startTime: '08:00', endTime: '08:40', isBreak: false },
            { slotNo: 2, label: 'Recess', startTime: '10:40', endTime: '11:05', isBreak: true }
          ]
    );
    setBellModalOpen(true);
  }

  function handleAddBellRow() {
    setBellSlots((prev) => [
      ...prev,
      {
        slotNo: prev.length + 1,
        label: `Period ${prev.filter((p) => !p.isBreak).length + 1}`,
        startTime: '09:00',
        endTime: '09:40',
        isBreak: false
      }
    ]);
  }

  async function handleSaveBell(e) {
    e.preventDefault();
    if (!selectedYearId || bellSlots.length === 0) return;

    setSavingBell(true);
    try {
      const payload = {
        financialYearId: selectedYearId,
        days: schedule?.days || DEFAULT_DAYS,
        slots: bellSlots.map((s, idx) => ({
          slotNo: idx + 1,
          label: s.label.trim() || `Slot ${idx + 1}`,
          startTime: s.startTime.trim(),
          endTime: s.endTime.trim(),
          isBreak: Boolean(s.isBreak)
        }))
      };
      const res = await savePeriodSchedule(payload);
      setSchedule(res.data);
      setBellModalOpen(false);
      showAlert(res.message || 'Bell schedule saved.', 'success');
    } catch (err) {
      showAlert(err.message || 'Failed to save bell schedule', 'error');
    } finally {
      setSavingBell(false);
    }
  }

  function handleCellChange(day, slotNo, subjectId) {
    const key = `${day}::${slotNo}`;
    setGridMap((prev) => {
      const next = { ...prev };
      if (!subjectId) {
        delete next[key];
      } else {
        next[key] = subjectId;
      }
      return next;
    });
  }

  async function handleAutoGenerate() {
    if (allocatedSubjects.length === 0) {
      showAlert('Assign Subject Teachers in Teachers (FY) tab first.', 'warning');
      return;
    }
    const teachingSlots = slots.filter((s) => !s.isBreak);
    if (teachingSlots.length === 0) {
      showAlert('Load or add Period Timings first.', 'warning');
      return;
    }

    if (Object.keys(gridMap).length > 0) {
      const ok = await confirmAction({
        title: 'Auto-Generate Weekly Timetable?',
        message: `This will replace the current grid for ${currentClass?.name || ''} - ${selectedSectionName} using your assigned weekly periods without clashing with other classes.`,
        confirmText: 'Auto-Generate',
        cancelText: 'Cancel',
        variant: 'primary'
      });
      if (!ok) return;
    }

    const nextGrid = {};
    const daySubjectUsed = new Map(); // day -> Set(subjectId)
    let placedTotal = 0;
    let unplacedTotal = 0;

    // Sort highest periodsPerWeek first so heavy subjects get spread first
    const orderedSubjects = [...allocatedSubjects].sort(
      (a, b) => Number(b.periodsPerWeek || 0) - Number(a.periodsPerWeek || 0)
    );

    orderedSubjects.forEach((st, subIdx) => {
      const subId = String(st.subjectId);
      const tId = st.teacherId ? String(st.teacherId) : '';
      const needed = Math.max(0, Number(st.periodsPerWeek || 0));
      let remaining = needed;

      // Pass 1: At most 1 period of this subject per day (spread evenly Mon-Sat)
      for (let dOffset = 0; dOffset < days.length && remaining > 0; dOffset += 1) {
        const day = days[(dOffset + subIdx) % days.length];
        const usedOnDay = daySubjectUsed.get(day) || new Set();
        if (usedOnDay.has(subId)) continue;

        for (let sIdx = 0; sIdx < teachingSlots.length; sIdx += 1) {
          const slot = teachingSlots[sIdx];
          const key = `${day}::${slot.slotNo}`;
          if (nextGrid[key]) continue;
          if (tId && otherBusyMap.has(`${tId}::${day}::${slot.slotNo}`)) continue;

          nextGrid[key] = subId;
          usedOnDay.add(subId);
          daySubjectUsed.set(day, usedOnDay);
          remaining -= 1;
          placedTotal += 1;
          break;
        }
      }

      // Pass 2: If subject has > days.length periods (e.g. 7-8/wk), fill remaining slots
      for (let dOffset = 0; dOffset < days.length && remaining > 0; dOffset += 1) {
        const day = days[(dOffset + subIdx) % days.length];
        for (let sIdx = 0; sIdx < teachingSlots.length && remaining > 0; sIdx += 1) {
          const slot = teachingSlots[sIdx];
          const key = `${day}::${slot.slotNo}`;
          if (nextGrid[key]) continue;
          if (tId && otherBusyMap.has(`${tId}::${day}::${slot.slotNo}`)) continue;

          nextGrid[key] = subId;
          remaining -= 1;
          placedTotal += 1;
        }
      }

      unplacedTotal += remaining;
    });

    setGridMap(nextGrid);
    if (unplacedTotal > 0) {
      showAlert(
        `Placed ${placedTotal} periods (${unplacedTotal} could not fit without teacher clash or extra slots). Review and click Save!`,
        'warning'
      );
    } else {
      showAlert(
        `Auto-generated all ${placedTotal} periods cleanly! Review the grid and click Save Timetable.`,
        'success'
      );
    }
  }

  async function handleSaveTimetable() {
    if (!selectedYearId || !selectedClassId || !selectedSectionName) return;

    const entries = [];
    for (const [key, subjectId] of Object.entries(gridMap)) {
      if (!subjectId) continue;
      const [day, slotStr] = key.split('::');
      const slotNo = Number(slotStr);
      const st = subjectTeacherById.get(String(subjectId));
      entries.push({
        day,
        slotNo,
        subjectId,
        teacherId: st?.teacherId ? String(st.teacherId) : null
      });
    }

    setSavingGrid(true);
    try {
      const res = await saveSectionTimetable({
        financialYearId: selectedYearId,
        classId: selectedClassId,
        sectionName: selectedSectionName,
        entries
      });
      showAlert(res.message || 'Weekly timetable saved!', 'success');
      await loadWorkspace(selectedYearId);
    } catch (err) {
      showAlert(err.message || 'Could not save timetable', 'error');
    } finally {
      setSavingGrid(false);
    }
  }

  if (!selectedYear) {
    return (
      <div className="py-10 text-center space-y-3 border border-dashed border-stone-200 rounded-2xl">
        <CalendarDays className="w-8 h-8 text-amber-500 mx-auto" />
        <p className="text-sm font-bold text-stone-800">No Financial Year Selected</p>
        <p className="text-xs text-stone-500">Create a Financial Year first in `/calendar` to build class timetables.</p>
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

  const days = schedule?.days || DEFAULT_DAYS;
  const slots = schedule?.slots || [];

  return (
    <div className="space-y-4">
      {/* Top Controls: FY Badge + Bell Schedule Config + Class/Section Picker */}
      <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-[#0F2A26] text-white font-bold">
            Timetable • FY {selectedYear.label}
          </span>
          {selectedYear.isLocked && (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold inline-flex items-center gap-1">
              <Lock className="w-3 h-3" /> Locked (Read-Only)
            </span>
          )}
          {currentAllocation?.classTeacherName && (
            <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-[11px] font-semibold text-stone-700">
              Class Teacher: <strong className="text-teal-800">{currentAllocation.classTeacherName}</strong>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!selectedYear.isLocked && slots.length === 0 && (
            <button
              type="button"
              disabled={savingBell}
              onClick={handleLoadDefaultBell}
              className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Load 8-Period Bell Schedule
            </button>
          )}

          <button
            type="button"
            disabled={selectedYear.isLocked}
            onClick={openBellEditor}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-teal-700" />
            Bell Timings ({slots.length})
          </button>
        </div>
      </div>

      {/* Class + Section Selector + Save */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Class</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 font-bold text-stone-800"
            >
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.wing})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Section</label>
            <select
              value={selectedSectionName}
              onChange={(e) => setSelectedSectionName(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 font-bold text-stone-800"
            >
              {(currentClass?.sections || []).map((s) => (
                <option key={s.name} value={s.name}>
                  Section {s.name} {s.roomNo ? `(${s.roomNo})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={slots.length === 0 || Object.keys(gridMap).length === 0}
            onClick={() => setViewModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Eye className="w-4 h-4 text-teal-700" />
            View / Print
          </button>

          <button
            type="button"
            disabled={selectedYear.isLocked || slots.length === 0 || allocatedSubjects.length === 0}
            onClick={handleAutoGenerate}
            className="px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-teal-700" />
            Auto-Generate Timetable
          </button>

          {Object.keys(gridMap).length > 0 && !selectedYear.isLocked && (
            <button
              type="button"
              onClick={() => setGridMap({})}
              className="px-3 py-2.5 rounded-xl bg-white hover:bg-rose-50 border border-stone-200 text-stone-600 hover:text-rose-700 text-xs font-bold cursor-pointer"
            >
              Clear Grid
            </button>
          )}

          <button
            type="button"
            disabled={selectedYear.isLocked || savingGrid || slots.length === 0 || !selectedSectionName}
            onClick={handleSaveTimetable}
            className="px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4 text-teal-300" />
            {savingGrid ? 'Saving Timetable...' : `Save ${currentClass?.name || ''} - ${selectedSectionName} Timetable`}
          </button>
        </div>
      </div>

      {/* Period Budget Chips */}
      {allocatedSubjects.length === 0 ? (
        <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center gap-2 text-xs text-amber-900">
          <Info className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Is Class-Section ke liye abhi koi Subject Teacher assign nahi hua hai. Pehle <strong>Teachers (FY)</strong> tab me subjects & teachers assign karein — tab yahan grid me options dikhenge!
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {allocatedSubjects.map((st) => {
            const placed = placedCounts[String(st.subjectId)] || 0;
            const target = Number(st.periodsPerWeek || 0);
            const badgeStyle =
              placed === target
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : placed > target
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-white text-stone-700 border-stone-200';
            return (
              <div
                key={st.subjectId}
                className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 ${badgeStyle}`}
              >
                <span className="font-bold">{st.subjectName || st.subjectCode}</span>
                <span className="opacity-70">
                  ({st.teacherName ? st.teacherName.split(' (')[0] : 'No Teacher'})
                </span>
                <span className="px-1.5 py-0.5 rounded bg-black/5 font-extrabold">
                  {placed}/{target}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Weekly Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-stone-500">Loading weekly timetable...</div>
      ) : slots.length === 0 ? (
        <div className="py-12 text-center space-y-2 border border-dashed border-stone-200 rounded-2xl">
          <Clock className="w-8 h-8 text-stone-300 mx-auto" />
          <p className="text-sm font-bold text-stone-700">No Period Bell Schedule Configured for FY {selectedYear.label}</p>
          <p className="text-xs text-stone-500">
            Click <strong>Load 8-Period Bell Schedule</strong> or <strong>Bell Timings</strong> above to set period rows.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[880px]">
            <thead>
              <tr className="bg-stone-50 text-stone-500 uppercase text-[11px] border-b border-stone-200">
                <th className="py-3 px-4 w-44">Period / Time</th>
                {days.map((d) => (
                  <th key={d} className="py-3 px-2.5 text-center">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {slots.map((slot) => {
                if (slot.isBreak) {
                  return (
                    <tr key={slot.slotNo} className="bg-amber-50/70">
                      <td className="py-2.5 px-4 font-bold text-amber-900">
                        <div>{slot.label}</div>
                        <div className="text-[10px] font-normal text-amber-700">
                          {slot.startTime} – {slot.endTime}
                        </div>
                      </td>
                      <td colSpan={days.length} className="py-2.5 px-4 text-center text-[11px] font-bold uppercase tracking-wider text-amber-800">
                        Break / Recess Time
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={slot.slotNo} className="hover:bg-stone-50/40">
                    <td className="py-2.5 px-4 border-r border-stone-100">
                      <div className="font-bold text-stone-900">{slot.label}</div>
                      <div className="text-[10px] text-stone-500">
                        {slot.startTime} – {slot.endTime}
                      </div>
                    </td>

                    {days.map((day) => {
                      const cellKey = `${day}::${slot.slotNo}`;
                      const selectedSubId = gridMap[cellKey] || '';
                      const selectedMeta = selectedSubId ? subjectTeacherById.get(selectedSubId) : null;
                      const busyWhere =
                        selectedMeta?.teacherId
                          ? otherBusyMap.get(`${String(selectedMeta.teacherId)}::${day}::${slot.slotNo}`)
                          : null;

                      return (
                        <td key={cellKey} className="p-2 align-top">
                          <select
                            disabled={selectedYear.isLocked || allocatedSubjects.length === 0}
                            value={selectedSubId}
                            onChange={(e) => handleCellChange(day, slot.slotNo, e.target.value)}
                            className={`w-full px-2 py-1.5 text-[11px] rounded-lg border focus:outline-none ${
                              busyWhere
                                ? 'bg-rose-50 border-rose-400 text-rose-900 font-bold'
                                : selectedSubId
                                ? 'bg-teal-50/70 border-teal-200 text-stone-900 font-semibold'
                                : 'bg-white border-stone-200 text-stone-400'
                            }`}
                          >
                            <option value="">-- Free --</option>
                            {allocatedSubjects.map((st) => (
                              <option key={st.subjectId} value={String(st.subjectId)}>
                                {st.subjectName || st.subjectCode}
                                {st.teacherName ? ` (${st.teacherName.split(' (')[0]})` : ''}
                              </option>
                            ))}
                          </select>

                          {busyWhere && (
                            <div className="mt-1 text-[10px] font-bold text-rose-700 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              Busy: {busyWhere}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Bell Schedule Modal */}
      {bellModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                Bell Timings / Period Schedule — FY {selectedYear.label}
              </h3>
              <button
                type="button"
                onClick={() => setBellModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBell} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="space-y-2">
                {bellSlots.map((s, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <div className="col-span-4">
                      <input
                        type="text"
                        required
                        value={s.label}
                        onChange={(e) =>
                          setBellSlots((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, label: e.target.value } : row))
                          )
                        }
                        placeholder="Period 1"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white font-semibold"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="time"
                        required
                        value={s.startTime}
                        onChange={(e) =>
                          setBellSlots((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, startTime: e.target.value } : row))
                          )
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-stone-200 bg-white"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="time"
                        required
                        value={s.endTime}
                        onChange={(e) =>
                          setBellSlots((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, endTime: e.target.value } : row))
                          )
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-stone-200 bg-white"
                      />
                    </div>
                    <div className="col-span-2 flex items-center justify-between gap-1">
                      <label className="inline-flex items-center gap-1 text-[10px] font-bold text-stone-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(s.isBreak)}
                          onChange={(e) =>
                            setBellSlots((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, isBreak: e.target.checked } : row))
                            )
                          }
                        />
                        Break
                      </label>
                      <button
                        type="button"
                        onClick={() => setBellSlots((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1 text-stone-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddBellRow}
                className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Period / Break
              </button>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBellModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBell}
                  className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingBell ? 'Saving...' : 'Save Bell Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View / Print Read-Only Timetable Modal */}
      {viewModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-5xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-display font-extrabold text-stone-900">
                  {currentClass?.name || ''} - Section {selectedSectionName} • Weekly Timetable (FY {selectedYear.label})
                </h3>
                <p className="text-xs text-stone-500">
                  Class Teacher: <strong className="text-stone-800">{currentAllocation?.classTeacherName || 'Unassigned'}</strong>
                  {currentClass?.sections?.find((s) => s.name === selectedSectionName)?.roomNo
                    ? ` • Room ${currentClass.sections.find((s) => s.name === selectedSectionName).roomNo}`
                    : ''}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-teal-300" />
                  Print Sheet
                </button>
                <button
                  type="button"
                  onClick={() => setViewModalOpen(false)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 max-h-[80vh] overflow-auto">
              <table className="w-full text-left text-xs border border-stone-200 rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-stone-100 text-stone-600 uppercase text-[11px] border-b border-stone-200">
                    <th className="py-3 px-3 w-40 border-r border-stone-200">Period / Time</th>
                    {days.map((d) => (
                      <th key={d} className="py-3 px-3 text-center border-r last:border-r-0 border-stone-200">
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {slots.map((slot) => {
                    if (slot.isBreak) {
                      return (
                        <tr key={slot.slotNo} className="bg-amber-50/70">
                          <td className="py-2.5 px-3 font-bold text-amber-900 border-r border-stone-200">
                            <div>{slot.label}</div>
                            <div className="text-[10px] font-normal text-amber-700">
                              {slot.startTime} – {slot.endTime}
                            </div>
                          </td>
                          <td colSpan={days.length} className="py-2.5 px-3 text-center text-[11px] font-bold uppercase tracking-wider text-amber-800">
                            Break / Recess
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={slot.slotNo}>
                        <td className="py-2.5 px-3 border-r border-stone-200 bg-stone-50/50">
                          <div className="font-bold text-stone-900">{slot.label}</div>
                          <div className="text-[10px] text-stone-500">
                            {slot.startTime} – {slot.endTime}
                          </div>
                        </td>
                        {days.map((day) => {
                          const subId = gridMap[`${day}::${slot.slotNo}`] || '';
                          const meta = subId ? subjectTeacherById.get(String(subId)) : null;
                          return (
                            <td
                              key={`${day}::${slot.slotNo}`}
                              className="py-2.5 px-2.5 text-center border-r last:border-r-0 border-stone-200 align-middle"
                            >
                              {meta ? (
                                <div className="space-y-0.5">
                                  <div className="font-bold text-stone-900 leading-tight">
                                    {meta.subjectName || meta.subjectCode}
                                  </div>
                                  {meta.teacherName && (
                                    <div className="text-[10px] text-teal-800 font-semibold">
                                      {meta.teacherName.split(' (')[0]}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[11px] text-stone-300">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
