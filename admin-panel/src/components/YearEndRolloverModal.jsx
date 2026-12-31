import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckSquare,
  Copy,
  GraduationCap,
  Loader2,
  RefreshCw,
  Search,
  Square,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import { fetchAcademicOverview } from '../services/classesApi';
import { cloneFinancialYearSetup } from '../services/financialYearApi';
import { fetchStudents, promoteStudents } from '../services/studentsApi';

export default function YearEndRolloverModal({
  open,
  onClose,
  initialTab = 'promote',
  onCompleted
}) {
  const { financialYears, selectedYearId } = useFinancialYear();
  const { showAlert, showConfirm } = useAlertConfirm();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [classes, setClasses] = useState([]);

  // Tab 1: Student Promotion / Passout state
  const [sourceFyId, setSourceFyId] = useState('');
  const [targetFyId, setTargetFyId] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [action, setAction] = useState('promote');
  const [targetClassId, setTargetClassId] = useState('');
  const [targetSectionName, setTargetSectionName] = useState('SAME');
  const [batchYear, setBatchYear] = useState('');
  const [stream, setStream] = useState('General');
  const [submittingPromote, setSubmittingPromote] = useState(false);

  // Tab 2: Clone FY Setup state
  const [cloneSourceFyId, setCloneSourceFyId] = useState('');
  const [cloneTargetFyId, setCloneTargetFyId] = useState('');
  const [cloneFeeSetup, setCloneFeeSetup] = useState(true);
  const [cloneClassAllocations, setCloneClassAllocations] = useState(true);
  const [cloneTimetableSchedule, setCloneTimetableSchedule] = useState(true);
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [submittingClone, setSubmittingClone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab || 'promote');
    fetchAcademicOverview()
      .then((res) => setClasses(res.classes || []))
      .catch(() => setClasses([]));
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || !financialYears.length) return;
    const defaultSrc = selectedYearId || financialYears[0]?._id || '';
    const unlockedOther =
      financialYears.find((y) => y._id !== defaultSrc && !y.isLocked)?._id ||
      financialYears.find((y) => y._id !== defaultSrc)?._id ||
      defaultSrc;

    setSourceFyId((prev) => prev || defaultSrc);
    setTargetFyId((prev) => prev || unlockedOther);
    setCloneSourceFyId((prev) => prev || defaultSrc);
    setCloneTargetFyId((prev) => prev || unlockedOther);

    const srcObj = financialYears.find((y) => y._id === defaultSrc);
    if (srcObj?.label) setBatchYear(srcObj.label);
  }, [open, financialYears, selectedYearId]);

  useEffect(() => {
    if (!open || activeTab !== 'promote' || !sourceFyId) return;
    let cancelled = false;
    setLoadingStudents(true);
    fetchStudents({
      financialYearId: sourceFyId,
      page: 1,
      limit: 50,
      search: searchTerm.trim(),
      classId: classFilter,
      sectionName: sectionFilter
    })
      .then((res) => {
        if (cancelled) return;
        const rows = res.data || [];
        setStudents(rows);
        setSelectedIds(
          rows.filter((s) => s.enrollmentStatus === 'Active' || !s.enrollmentStatus).map((s) => s._id)
        );
      })
      .catch((err) => {
        if (!cancelled) showAlert(err.message || 'Failed to load students for rollover', 'error');
      })
      .finally(() => {
        if (!cancelled) setLoadingStudents(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, activeTab, sourceFyId, classFilter, sectionFilter, searchTerm]);

  const sourceClassObj = useMemo(
    () => classes.find((c) => c._id === classFilter) || null,
    [classes, classFilter]
  );

  const filterSections = useMemo(() => {
    if (sourceClassObj?.sections?.length) return sourceClassObj.sections.map((s) => s.name);
    return Array.from(new Set(classes.flatMap((c) => (c.sections || []).map((s) => s.name)))).sort();
  }, [classes, sourceClassObj]);

  const targetClassObj = useMemo(
    () => classes.find((c) => c._id === targetClassId) || null,
    [classes, targetClassId]
  );

  // Suggest next class when class filter changes
  useEffect(() => {
    if (!classes.length) return;
    if (action === 'detain' && classFilter) {
      setTargetClassId(classFilter);
      return;
    }
    if (action === 'promote' && classFilter) {
      const idx = classes.findIndex((c) => c._id === classFilter);
      if (idx >= 0 && idx + 1 < classes.length) {
        setTargetClassId(classes[idx + 1]._id);
      } else {
        setTargetClassId(classFilter);
      }
    }
  }, [classFilter, action, classes]);

  if (!open) return null;

  function toggleStudent(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectAll() {
    if (selectedIds.length === students.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(students.map((s) => s._id));
    }
  }

  async function handlePromoteSubmit(e) {
    e.preventDefault();
    if (!sourceFyId) return showAlert('Select a source Financial Year', 'warning');
    if (!selectedIds.length) return showAlert('Select at least one student', 'warning');

    if (action !== 'passout') {
      if (!targetFyId) return showAlert('Select a target Financial Year', 'warning');
      if (!targetClassId) return showAlert('Select a target Class', 'warning');
      if (action === 'detain' && sourceFyId === targetFyId) {
        return showAlert('Source and Target Financial Year must be different', 'warning');
      }
    }

    const confirmed = await showConfirm({
      title: action === 'passout' ? 'Mark Students as Passout / Alumni?' : 'Confirm Year-End Student Rollover?',
      message:
        action === 'passout'
          ? `${selectedIds.length} student(s) will be marked Passout and added to the Alumni directory.`
          : `${selectedIds.length} student(s) will be enrolled into ${targetClassObj?.name || 'target class'} in the selected Target Financial Year.`,
      confirmLabel: action === 'passout' ? 'Move to Alumni' : 'Confirm Rollover'
    });
    if (!confirmed) return;

    setSubmittingPromote(true);
    try {
      const res = await promoteStudents({
        sourceFinancialYearId: sourceFyId,
        targetFinancialYearId: action === 'passout' ? sourceFyId : targetFyId,
        studentIds: selectedIds,
        action,
        targetClassId: action === 'passout' ? '' : targetClassId,
        targetSectionName: action === 'passout' ? 'SAME' : targetSectionName,
        batchYear: batchYear.trim(),
        stream: stream.trim() || 'General'
      });
      showAlert(res.message || 'Student rollover completed', 'success');
      if (onCompleted) onCompleted();
      onClose();
    } catch (err) {
      showAlert(err.message || 'Failed to complete student rollover', 'error');
    } finally {
      setSubmittingPromote(false);
    }
  }

  async function handleCloneSubmit(e) {
    e.preventDefault();
    if (!cloneSourceFyId || !cloneTargetFyId) {
      return showAlert('Select both Source and Target Financial Years', 'warning');
    }
    if (cloneSourceFyId === cloneTargetFyId) {
      return showAlert('Source and Target Financial Years must be different', 'warning');
    }
    if (!cloneFeeSetup && !cloneClassAllocations && !cloneTimetableSchedule) {
      return showAlert('Select at least one setup module to clone', 'warning');
    }

    const confirmed = await showConfirm({
      title: 'Clone FY Setup to Target Year?',
      message: overwriteExisting
        ? 'Existing Fee Setup / Allocations / Bell Schedule in the target FY will be replaced with the source FY configuration.'
        : 'Missing Fee Setup / Allocations / Bell Schedule in the target FY will be copied from the source FY without overwriting existing records.',
      confirmLabel: 'Clone Setup'
    });
    if (!confirmed) return;

    setSubmittingClone(true);
    try {
      const res = await cloneFinancialYearSetup({
        sourceFinancialYearId: cloneSourceFyId,
        targetFinancialYearId: cloneTargetFyId,
        cloneFeeSetup,
        cloneClassAllocations,
        cloneTimetableSchedule,
        overwriteExisting
      });
      showAlert(res.message || 'Financial Year setup cloned successfully', 'success');
      if (onCompleted) onCompleted();
      onClose();
    } catch (err) {
      showAlert(err.message || 'Failed to clone Financial Year setup', 'error');
    } finally {
      setSubmittingClone(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F2A26] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
              <ArrowRightLeft className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-base font-bold">Year-End Promotion &amp; FY Rollover</h2>
              <p className="text-xs text-emerald-100/80">
                Promote students between academic years, move seniors to Alumni, or clone FY setup.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('promote')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
              activeTab === 'promote'
                ? 'border-[#0F2A26] text-[#0F2A26]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Promote / Passout Students
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('clone')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
              activeTab === 'clone'
                ? 'border-[#0F2A26] text-[#0F2A26]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Copy className="w-4 h-4" />
            Clone FY Setup (Fees, Teachers &amp; Bell)
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'promote' ? (
            <form onSubmit={handlePromoteSubmit} className="space-y-5">
              {/* Filter Row */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Source FY
                  </label>
                  <select
                    value={sourceFyId}
                    onChange={(e) => {
                      setSourceFyId(e.target.value);
                      const found = financialYears.find((y) => y._id === e.target.value);
                      if (found?.label) setBatchYear(found.label);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    {financialYears.map((fy) => (
                      <option key={fy._id} value={fy._id}>
                        {fy.label} {fy.isActive ? '(Active)' : ''} {fy.isLocked ? '[Locked]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Source Class
                  </label>
                  <select
                    value={classFilter}
                    onChange={(e) => {
                      setClassFilter(e.target.value);
                      setSectionFilter('');
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="">All Classes</option>
                    {classes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Section
                  </label>
                  <select
                    value={sectionFilter}
                    onChange={(e) => setSectionFilter(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="">All Sections</option>
                    {filterSections.map((sec) => (
                      <option key={sec} value={sec}>
                        Section {sec}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Search Student
                  </label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Name or Adm No."
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Action & Destination Row */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                    Rollover Action
                  </label>
                  <select
                    value={action}
                    onChange={(e) => setAction(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-bold text-slate-800"
                  >
                    <option value="promote">Promote to Next Class</option>
                    <option value="detain">Detain (Repeat Class)</option>
                    <option value="passout">Passout &amp; Move to Alumni</option>
                  </select>
                </div>

                {action !== 'passout' ? (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                        Target FY
                      </label>
                      <select
                        value={targetFyId}
                        onChange={(e) => setTargetFyId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold text-slate-800"
                      >
                        <option value="">Select Target FY</option>
                        {financialYears.map((fy) => (
                          <option key={fy._id} value={fy._id} disabled={fy.isLocked}>
                            {fy.label} {fy.isActive ? '(Active)' : ''} {fy.isLocked ? '(Locked)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                        Target Class
                      </label>
                      <select
                        value={targetClassId}
                        onChange={(e) => {
                          setTargetClassId(e.target.value);
                          setTargetSectionName('SAME');
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold text-slate-800"
                      >
                        <option value="">Select Target Class</option>
                        {classes.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                        Target Section
                      </label>
                      <select
                        value={targetSectionName}
                        onChange={(e) => setTargetSectionName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold text-slate-800"
                      >
                        <option value="SAME">Keep Same Section</option>
                        {(targetClassObj?.sections || []).map((sec) => (
                          <option key={sec.name} value={sec.name}>
                            Section {sec.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                        Alumni Batch Year
                      </label>
                      <input
                        type="text"
                        value={batchYear}
                        onChange={(e) => setBatchYear(e.target.value)}
                        placeholder="e.g. 2025-26"
                        className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold text-slate-800"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-emerald-900 uppercase mb-1">
                        Stream / Class Label
                      </label>
                      <input
                        type="text"
                        value={stream}
                        onChange={(e) => setStream(e.target.value)}
                        placeholder="e.g. Class 12 Science / Passout"
                        className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold text-slate-800"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Student List */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-[#0F2A26] cursor-pointer"
                  >
                    {students.length > 0 && selectedIds.length === students.length ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                    Select All ({selectedIds.length} / {students.length} shown)
                  </button>
                  <span className="text-[11px] text-slate-500">
                    Showing up to 50 students per filter
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                  {loadingStudents ? (
                    <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading students...
                    </div>
                  ) : students.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500">
                      No students found for selected source FY and class filter.
                    </div>
                  ) : (
                    students.map((stu) => {
                      const checked = selectedIds.includes(stu._id);
                      const status = stu.enrollmentStatus || 'Active';
                      return (
                        <label
                          key={stu._id}
                          className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleStudent(stu._id)}
                              className="w-4 h-4 rounded border-slate-300 text-emerald-700"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 truncate">{stu.name}</p>
                              <p className="text-[11px] text-slate-500">
                                {stu.admissionNo} • {stu.className}-{stu.sectionName} #{stu.rollNo}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              status === 'Active'
                                ? 'bg-emerald-100 text-emerald-700'
                                : status === 'Promoted'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {status}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPromote || !selectedIds.length}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {submittingPromote ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <GraduationCap className="w-4 h-4" />
                  )}
                  {action === 'passout'
                    ? `Passout ${selectedIds.length} Student(s)`
                    : `${action === 'detain' ? 'Detain' : 'Promote'} ${selectedIds.length} Student(s)`}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCloneSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Copy From (Source FY)
                  </label>
                  <select
                    value={cloneSourceFyId}
                    onChange={(e) => setCloneSourceFyId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="">Select Source FY</option>
                    {financialYears.map((fy) => (
                      <option key={fy._id} value={fy._id}>
                        {fy.label} {fy.isActive ? '(Active)' : ''} {fy.isLocked ? '[Locked]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Copy Into (Target FY)
                  </label>
                  <select
                    value={cloneTargetFyId}
                    onChange={(e) => setCloneTargetFyId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="">Select Target FY</option>
                    {financialYears.map((fy) => (
                      <option key={fy._id} value={fy._id} disabled={fy.isLocked}>
                        {fy.label} {fy.isActive ? '(Active)' : ''} {fy.isLocked ? '(Locked)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-700">Select Modules to Clone</p>

                <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cloneFeeSetup}
                    onChange={(e) => setCloneFeeSetup(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Fee Setup, Transport/Hostel Slabs &amp; Class Fee Structures
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Copies billing policy, late fee rules, bus zone slabs, hostel fees, and class-wise fee slabs.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cloneClassAllocations}
                    onChange={(e) => setCloneClassAllocations(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Class Teacher &amp; Subject Teacher Allocations
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Copies class-teacher and subject-teacher mappings for all sections.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cloneTimetableSchedule}
                    onChange={(e) => setCloneTimetableSchedule(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">Bell Period Schedule</p>
                    <p className="text-[11px] text-slate-500">
                      Copies daily period timings and break slots configuration.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-amber-200 bg-amber-50/60 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overwriteExisting}
                    onChange={(e) => setOverwriteExisting(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-amber-400 text-amber-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-amber-900">
                      Overwrite existing records in Target FY
                    </p>
                    <p className="text-[11px] text-amber-800/80">
                      Leave unchecked to safely skip modules that already have setup in the target FY.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingClone}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {submittingClone ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  Clone FY Setup
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
