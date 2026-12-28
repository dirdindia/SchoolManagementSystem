import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  Copy,
  Edit3,
  Eye,
  Info,
  Lock,
  Plus,
  Trash2,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import { useFinancialYear } from '../context/FinancialYearContext';
import {
  copyClassAllocations,
  fetchClassAllocations,
  saveClassAllocation
} from '../services/classesApi';

export function ClassAllocationTab({ classes = [], subjects = [] }) {
  const navigate = useNavigate();
  const { showAlert, confirmAction } = useAlertConfirm();
  const { financialYears, selectedYear, selectedYearId } = useFinancialYear();

  const [allocations, setAllocations] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [wingFilter, setWingFilter] = useState('All');

  // Copy from previous FY
  const [copySourceId, setCopySourceId] = useState('');
  const [copying, setCopying] = useState(false);

  // Modal state
  const [viewTarget, setViewTarget] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [targetCls, setTargetCls] = useState(null);
  const [targetSection, setTargetSection] = useState(null);
  const [classTeacherId, setClassTeacherId] = useState('');
  const [subjectRows, setSubjectRows] = useState([]);
  const [extraSubjectId, setExtraSubjectId] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadAllocations(fyId) {
    if (!fyId) {
      setAllocations([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetchClassAllocations(fyId);
      setAllocations(res.data?.allocations || []);
      setTeachers(res.data?.teachers || []);
    } catch (err) {
      showAlert(err.message || 'Failed to load FY allocations', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllocations(selectedYearId);
  }, [selectedYearId]);

  const allocationMap = new Map(
    allocations.map((a) => [`${String(a.classId)}::${String(a.sectionName).toUpperCase()}`, a])
  );

  function openAssignModal(cls, sec) {
    const key = `${String(cls._id)}::${String(sec.name).toUpperCase()}`;
    const existing = allocationMap.get(key);

    // Seed rows from existing saved subjectTeachers + any newly mapped class subjects
    const existingMap = new Map(
      (existing?.subjectTeachers || []).map((st) => [String(st.subjectId), st])
    );

    const rows = [];
    const seenIds = new Set();

    // Class's mapped subjects first
    for (const s of cls.subjects || []) {
      const subId = typeof s === 'string' ? s : s._id;
      const saved = existingMap.get(String(subId));
      rows.push({
        subjectId: String(subId),
        subjectCode: s.code || saved?.subjectCode || '',
        subjectName: s.name || saved?.subjectName || 'Subject',
        teacherId: saved?.teacherId ? String(saved.teacherId) : '',
        periodsPerWeek: saved?.periodsPerWeek ?? s.periodsPerWeek ?? 5
      });
      seenIds.add(String(subId));
    }

    // Any extra saved subjectTeachers not currently in cls.subjects
    for (const st of existing?.subjectTeachers || []) {
      if (!seenIds.has(String(st.subjectId))) {
        rows.push({
          subjectId: String(st.subjectId),
          subjectCode: st.subjectCode || '',
          subjectName: st.subjectName || 'Subject',
          teacherId: st.teacherId ? String(st.teacherId) : '',
          periodsPerWeek: st.periodsPerWeek ?? 5
        });
      }
    }

    setTargetCls(cls);
    setTargetSection(sec);
    setClassTeacherId(existing?.classTeacherId ? String(existing.classTeacherId) : '');
    setSubjectRows(rows);
    setExtraSubjectId('');
    setModalOpen(true);
  }

  function handleAddExtraSubjectRow() {
    if (!extraSubjectId) return;
    if (subjectRows.some((r) => r.subjectId === extraSubjectId)) {
      showAlert('That subject is already in the list.', 'warning');
      return;
    }
    const sub = subjects.find((s) => s._id === extraSubjectId);
    if (!sub) return;
    setSubjectRows((prev) => [
      ...prev,
      {
        subjectId: sub._id,
        subjectCode: sub.code,
        subjectName: sub.name,
        teacherId: '',
        periodsPerWeek: sub.periodsPerWeek || 5
      }
    ]);
    setExtraSubjectId('');
  }

  function handleRowChange(idx, field, value) {
    setSubjectRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  }

  function handleRemoveRow(idx) {
    setSubjectRows((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSaveAllocation(e) {
    e.preventDefault();
    if (!selectedYearId || !targetCls || !targetSection) return;

    setSaving(true);
    try {
      const payload = {
        financialYearId: selectedYearId,
        classId: targetCls._id,
        sectionName: targetSection.name,
        classTeacherId: classTeacherId || null,
        subjectTeachers: subjectRows.map((r) => ({
          subjectId: r.subjectId,
          teacherId: r.teacherId || null,
          periodsPerWeek: Number(r.periodsPerWeek || 0)
        }))
      };

      const res = await saveClassAllocation(payload);
      showAlert(res.message || 'Allocation saved!', 'success');
      setModalOpen(false);
      await loadAllocations(selectedYearId);
    } catch (err) {
      showAlert(err.message || 'Failed to save allocation', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyFromPrevious() {
    if (!copySourceId || !selectedYearId) return;
    const src = financialYears.find((f) => f._id === copySourceId);
    const ok = await confirmAction({
      title: `Copy Allocations from FY ${src?.label}?`,
      message: `Copy Class Teacher and Subject Teacher assignments from FY ${src?.label} into empty sections of FY ${selectedYear?.label}?`,
      confirmText: 'Copy Allocations',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    setCopying(true);
    try {
      const res = await copyClassAllocations(copySourceId, selectedYearId);
      showAlert(res.message || 'Allocations copied.', 'success');
      setCopySourceId('');
      await loadAllocations(selectedYearId);
    } catch (err) {
      showAlert(err.message || 'Failed to copy allocations', 'error');
    } finally {
      setCopying(false);
    }
  }

  if (!selectedYear) {
    return (
      <div className="py-10 text-center space-y-3 border border-dashed border-stone-200 rounded-2xl">
        <CalendarDays className="w-8 h-8 text-amber-500 mx-auto" />
        <p className="text-sm font-bold text-stone-800">No Financial Year Configured</p>
        <p className="text-xs text-stone-500 max-w-md mx-auto">
          Class Teachers & Subject Teachers har saal change hote hain, isliye pehle Financial Year (e.g. 2026-27) create karein.
        </p>
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="px-4 py-2 rounded-xl bg-[#0F2A26] text-white text-xs font-bold cursor-pointer"
        >
          Go to Calendar & Setup FY &rarr;
        </button>
      </div>
    );
  }

  const otherYears = financialYears.filter((f) => f._id !== selectedYearId);
  const filteredClasses = wingFilter === 'All' ? classes : classes.filter((c) => c.wing === wingFilter);
  const availableExtraSubjects = subjects.filter((s) => !subjectRows.some((r) => r.subjectId === s._id));

  return (
    <div className="space-y-4">
      {/* FY Status + Copy Bar */}
      <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-[#0F2A26] text-white font-bold">
            Session: FY {selectedYear.label}
          </span>
          {selectedYear.isActive && (
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold">
              Active Year
            </span>
          )}
          {selectedYear.isLocked && (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold inline-flex items-center gap-1">
              <Lock className="w-3 h-3" /> Locked (Read-Only)
            </span>
          )}
          <span className="text-stone-500">
            • {teachers.length} Teaching Faculty available in dropdown
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {otherYears.length > 0 && !selectedYear.isLocked && (
            <div className="flex items-center gap-1.5">
              <select
                value={copySourceId}
                onChange={(e) => setCopySourceId(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-xl border border-stone-200 bg-white"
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
                onClick={handleCopyFromPrevious}
                className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copying ? 'Copying...' : 'Copy'}
              </button>
            </div>
          )}

          <select
            value={wingFilter}
            onChange={(e) => setWingFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-stone-200 bg-white text-stone-700 font-semibold"
          >
            <option value="All">All Wings</option>
            {['Pre-Primary', 'Primary', 'Middle', 'Secondary', 'Senior Secondary'].map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>
      </div>

      {teachers.length === 0 && (
        <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Abhi koi Teacher / Coordinator hire nahi hua hai. Dropdown me teachers lane ke liye pehle{' '}
              <strong className="font-bold">Staff & Faculty (`/staff`)</strong> me teachers add karein.
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/staff')}
            className="px-3 py-1.5 rounded-lg bg-amber-900 text-white font-bold shrink-0 cursor-pointer"
          >
            Go to Staff &rarr;
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-xs text-stone-500">
          Loading FY {selectedYear.label} teacher allocations...
        </div>
      ) : filteredClasses.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-500">
          No classes found. Create classes first under the &quot;Classes &amp; Sections&quot; tab.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClasses.map((cls) => (
            <div key={cls._id} className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-stone-100 text-[11px] font-bold text-stone-600">
                    {cls.wing}
                  </span>
                  <h4 className="text-sm font-display font-extrabold text-stone-900">{cls.name}</h4>
                  <span className="text-[11px] text-stone-400">
                    • {(cls.sections || []).length} Section(s) • {(cls.subjects || []).length} Mapped Subject(s)
                  </span>
                </div>
              </div>

              {(cls.sections || []).length === 0 ? (
                <p className="text-xs text-stone-400">No sections configured in this class.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {cls.sections.map((sec) => {
                    const alloc = allocationMap.get(
                      `${String(cls._id)}::${String(sec.name).toUpperCase()}`
                    );
                    const assignedSubjects = (alloc?.subjectTeachers || []).filter((st) => st.teacherName);
                    const totalPeriods = (alloc?.subjectTeachers || []).reduce(
                      (sum, st) => sum + Number(st.periodsPerWeek || 0),
                      0
                    );

                    return (
                      <div
                        key={sec._id || sec.name}
                        className="p-3.5 rounded-xl bg-stone-50/70 border border-stone-200/80 flex flex-col justify-between gap-2.5 text-xs"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-stone-900">
                              Section {sec.name}
                              {sec.roomNo ? ` (Room ${sec.roomNo})` : ''}
                            </span>
                            <span className="text-[10px] font-semibold text-stone-500">
                              {totalPeriods} p/wk
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px]">
                            <UserCheck className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                            <span className="text-stone-500">Class Teacher:</span>
                            <span
                              className={`font-bold truncate ${
                                alloc?.classTeacherName ? 'text-stone-900' : 'text-amber-700'
                              }`}
                            >
                              {alloc?.classTeacherName || 'Unassigned'}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-[11px] text-stone-500">
                              <BookOpen className="w-3 h-3" />
                              <span>
                                Subject Teachers ({assignedSubjects.length} assigned)
                              </span>
                            </div>
                            {assignedSubjects.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {assignedSubjects.slice(0, 4).map((st) => (
                                  <span
                                    key={st.subjectId}
                                    className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] text-stone-700"
                                  >
                                    {st.subjectCode || st.subjectName}: <strong>{st.teacherName.split(' (')[0]}</strong> ({st.periodsPerWeek}p)
                                  </span>
                                ))}
                                {assignedSubjects.length > 4 && (
                                  <span className="px-2 py-0.5 rounded-md bg-stone-100 text-[10px] text-stone-600 font-semibold">
                                    +{assignedSubjects.length - 4} more
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setViewTarget({ cls, sec, alloc })}
                            className="px-3 py-1.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                            title="View Full Assignment"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>

                          <button
                            type="button"
                            disabled={selectedYear.isLocked}
                            onClick={() => openAssignModal(cls, sec)}
                            className="flex-1 py-1.5 rounded-lg bg-white hover:bg-teal-50 border border-stone-200 hover:border-teal-300 text-stone-800 text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            {selectedYear.isLocked ? 'Locked' : 'Assign Teachers'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* View Full Allocation Modal */}
      {viewTarget && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-extrabold text-stone-900">
                  {viewTarget.cls.name} - Section {viewTarget.sec.name} • FY {selectedYear.label}
                </h3>
                <p className="text-[11px] text-stone-500">
                  {viewTarget.sec.roomNo ? `Room ${viewTarget.sec.roomNo} • ` : ''}
                  Assigned Class Teacher &amp; Subject Teachers
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-200 flex items-center justify-between">
                <span className="font-bold text-stone-700 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-teal-700" /> Class Teacher
                </span>
                <span className="font-extrabold text-stone-900">
                  {viewTarget.alloc?.classTeacherName || 'Unassigned'}
                </span>
              </div>

              {(viewTarget.alloc?.subjectTeachers || []).length === 0 ? (
                <div className="py-6 text-center text-stone-500 border border-dashed border-stone-200 rounded-2xl">
                  No subject teachers assigned yet for this section.
                </div>
              ) : (
                <table className="w-full text-left border border-stone-200 rounded-xl overflow-hidden">
                  <thead className="bg-stone-50 text-stone-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Subject</th>
                      <th className="py-2.5 px-3">Assigned Teacher</th>
                      <th className="py-2.5 px-3 text-right">Periods / Week</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {viewTarget.alloc.subjectTeachers.map((st) => (
                      <tr key={st.subjectId}>
                        <td className="py-2.5 px-3 font-bold text-stone-900">
                          {st.subjectCode ? `${st.subjectCode} • ` : ''}
                          {st.subjectName}
                        </td>
                        <td className="py-2.5 px-3 text-stone-700">
                          {st.teacherName || <span className="text-amber-700 font-semibold">Unassigned</span>}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-teal-800">
                          {st.periodsPerWeek}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-stone-50 border-t border-stone-200 font-bold text-stone-900">
                    <tr>
                      <td colSpan={2} className="py-2 px-3">Total Weekly Periods</td>
                      <td className="py-2 px-3 text-right">
                        {viewTarget.alloc.subjectTeachers.reduce((s, r) => s + Number(r.periodsPerWeek || 0), 0)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              )}

              <div className="pt-2 flex justify-end gap-2">
                {!selectedYear.isLocked && (
                  <button
                    type="button"
                    onClick={() => {
                      const { cls, sec } = viewTarget;
                      setViewTarget(null);
                      openAssignModal(cls, sec);
                    }}
                    className="px-4 py-2 rounded-xl bg-teal-700 text-white font-bold cursor-pointer"
                  >
                    Edit Assignments
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewTarget(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Teachers Modal */}
      {modalOpen && targetCls && targetSection && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-2xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-extrabold text-stone-900">
                  {targetCls.name} - Section {targetSection.name} • FY {selectedYear.label}
                </h3>
                <p className="text-[11px] text-stone-500">
                  Assign this financial year&apos;s Class Teacher & Subject-wise Period Teachers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAllocation} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Class Teacher Selector */}
              <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-200/80 space-y-2">
                <label className="block text-xs font-bold text-stone-800 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-teal-700" />
                  Class Teacher (Section In-Charge)
                </label>
                <select
                  value={classTeacherId}
                  onChange={(e) => setClassTeacherId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                >
                  <option value="">-- Unassigned --</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.empCode}) — {t.subject || t.dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject-Wise Teachers Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-800">
                    Subject-Wise Teacher &amp; Weekly Periods
                  </label>
                  <span className="text-[11px] font-bold text-teal-800">
                    Total: {subjectRows.reduce((s, r) => s + Number(r.periodsPerWeek || 0), 0)} periods/wk
                  </span>
                </div>

                {subjectRows.length === 0 ? (
                  <p className="text-xs text-stone-500 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    Is class me abhi subjects mapped nahi hain — niche dropdown se subject add karein ya Class Edit me subjects tick karein.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {subjectRows.map((row, idx) => (
                      <div
                        key={row.subjectId}
                        className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs"
                      >
                        <div className="col-span-12 sm:col-span-4 font-bold text-stone-800 truncate">
                          {row.subjectCode ? `${row.subjectCode} • ` : ''}
                          {row.subjectName}
                        </div>

                        <div className="col-span-8 sm:col-span-5">
                          <select
                            value={row.teacherId}
                            onChange={(e) => handleRowChange(idx, 'teacherId', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 bg-white"
                          >
                            <option value="">-- Select Teacher --</option>
                            {teachers.map((t) => (
                              <option key={t._id} value={t._id}>
                                {t.name} ({t.empCode}) — {t.subject || t.dept}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-span-3 sm:col-span-2">
                          <input
                            type="number"
                            min={0}
                            max={40}
                            value={row.periodsPerWeek}
                            onChange={(e) => handleRowChange(idx, 'periodsPerWeek', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs rounded-lg border border-stone-200 bg-white text-center"
                            title="Periods per week"
                          />
                        </div>

                        <div className="col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(idx)}
                            className="p-1 text-stone-400 hover:text-red-600 cursor-pointer"
                            title="Remove subject row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {availableExtraSubjects.length > 0 && (
                  <div className="flex items-center gap-2 pt-1">
                    <select
                      value={extraSubjectId}
                      onChange={(e) => setExtraSubjectId(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                    >
                      <option value="">+ Add another subject to this section...</option>
                      {availableExtraSubjects.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!extraSubjectId}
                      onClick={handleAddExtraSubjectRow}
                      className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-800 disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : `Save FY ${selectedYear.label} Allocation`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
