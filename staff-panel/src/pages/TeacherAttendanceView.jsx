import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Lock, Save, Sparkles, UserCheck } from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { fetchClassAttendance, fetchStaffTimetable, saveClassAttendance } from '../services/staffPortalApi';

const STATUS_BUTTONS = [
  { key: 'P', label: 'Present', cls: 'bg-emerald-600 text-white border-emerald-600' },
  { key: 'A', label: 'Absent', cls: 'bg-rose-600 text-white border-rose-600' },
  { key: 'L', label: 'Late', cls: 'bg-amber-500 text-white border-amber-500' },
  { key: 'LV', label: 'Leave', cls: 'bg-indigo-600 text-white border-indigo-600' }
];

export function TeacherAttendanceView() {
  const {
    auth,
    currentYear,
    selectedYearId,
    classes,
    classTeacherSections,
    subjectAllocations,
    notify: onNotify
  } = useStaffPortal();

  const [slots, setSlots] = useState([]);
  const defaultClass = classTeacherSections[0]?.classId || classes[0]?._id || '';
  const defaultSection = classTeacherSections[0]?.sectionName || classes[0]?.sections?.[0]?.name || 'A';

  useEffect(() => {
    if (!auth?.token) return;
    fetchStaffTimetable(selectedYearId)
      .then((data) => setSlots(data?.slots || []))
      .catch(() => setSlots([]));
  }, [auth?.token, selectedYearId]);

  const [classId, setClassId] = useState(defaultClass);
  const [sectionName, setSectionName] = useState(defaultSection);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState('daily');
  const [slotNo, setSlotNo] = useState(1);
  const [subjectName, setSubjectName] = useState(subjectAllocations[0]?.subjectName || 'Subject Period');

  const [records, setRecords] = useState([]);
  const [alreadySaved, setAlreadySaved] = useState(false);
  const [markedByName, setMarkedByName] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const appliedCtKeyRef = useRef('');

  // Auto-select teacher's Class Teacher assigned class-section by default
  useEffect(() => {
    const ct = classTeacherSections[0];
    if (ct?.classId) {
      const key = `${selectedYearId}:${ct.classId}:${ct.sectionName}`;
      if (appliedCtKeyRef.current !== key) {
        appliedCtKeyRef.current = key;
        setClassId(String(ct.classId));
        setSectionName(ct.sectionName || 'A');
      }
      return;
    }
    if (!classId && classes.length > 0) {
      setClassId(classes[0]._id);
      setSectionName(classes[0]?.sections?.[0]?.name || 'A');
    }
  }, [selectedYearId, classes, classTeacherSections, classId]);

  const currentClass = classes.find((c) => c._id === classId);
  const sectionOptions = currentClass?.sections?.length
    ? currentClass.sections.map((s) => s.name)
    : ['A'];

  async function loadSheet() {
    if (!selectedYearId || !classId || !sectionName || !date) return;
    setLoading(true);
    try {
      const data = await fetchClassAttendance({
        financialYearId: selectedYearId,
        date,
        classId,
        sectionName,
        mode,
        slotNo: mode === 'daily' ? 0 : slotNo
      });
      setRecords(data.records || []);
      setAlreadySaved(Boolean(data.alreadySaved));
      setMarkedByName(data.markedByName || '');
    } catch (err) {
      onNotify?.(err.message || 'Failed to load attendance sheet');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSheet();
  }, [selectedYearId, classId, sectionName, date, mode, slotNo]);

  const setStudentStatus = (studentId, nextStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, status: nextStatus } : r))
    );
  };

  const setStudentRemarks = (studentId, remarks) => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, remarks } : r))
    );
  };

  const markAllPresent = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, status: 'P' })));
  };

  const counts = records.reduce(
    (acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      acc.total += 1;
      return acc;
    },
    { P: 0, A: 0, L: 0, LV: 0, total: 0 }
  );

  async function handleSaveAttendance() {
    if (!selectedYearId || !classId || !sectionName || records.length === 0) return;
    setSaving(true);
    try {
      const res = await saveClassAttendance({
        financialYearId: selectedYearId,
        date,
        classId,
        sectionName,
        mode,
        slotNo: mode === 'daily' ? 0 : Number(slotNo),
        subjectName: mode === 'daily' ? 'Daily Roll Call' : subjectName,
        records: records.map((r) => ({
          studentId: r.studentId,
          status: r.status,
          remarks: r.remarks || ''
        }))
      });
      setAlreadySaved(true);
      onNotify?.(res.message || 'Attendance saved!');
      await loadSheet();
    } catch (err) {
      onNotify?.(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  }

  const nonBreakSlots = slots.filter((s) => !s.isBreak);

  return (
    <div className="space-y-5">
      {/* Controls Card */}
      <div className="bento-card p-5 rounded-[26px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-teal-700" />
              Class Attendance Marker (FY {currentYear?.label || '—'})
            </h2>
            <p className="text-xs text-stone-500">
              Absent marks automatically send a real-time alert to the student&apos;s Bell Notification.
            </p>
          </div>
          {classTeacherSections.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-teal-700" />
              Class Teacher: {classTeacherSections.map((c) => `${c.className}-${c.sectionName}`).join(', ')}
            </span>
          )}
          {alreadySaved && (
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved {markedByName ? `by ${markedByName}` : ''}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block font-bold text-stone-600 mb-1">Attendance Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-600 mb-1">Class</label>
            <select
              value={classId}
              onChange={(e) => {
                const nextId = e.target.value;
                const cls = classes.find((c) => c._id === nextId);
                setClassId(nextId);
                setSectionName(cls?.sections?.[0]?.name || 'A');
              }}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            >
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-stone-600 mb-1">Section</label>
            <select
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            >
              {sectionOptions.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-stone-600 mb-1">Register Mode</label>
            <div className="flex bg-stone-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setMode('daily')}
                className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer ${
                  mode === 'daily' ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'
                }`}
              >
                Daily Roll
              </button>
              <button
                type="button"
                onClick={() => setMode('period')}
                className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer ${
                  mode === 'period' ? 'bg-white text-teal-800 shadow-2xs' : 'text-stone-600'
                }`}
              >
                Period / Lab
              </button>
            </div>
          </div>

          {mode === 'period' && (
            <div>
              <label className="block font-bold text-stone-600 mb-1">Period &amp; Subject</label>
              <div className="flex gap-1.5">
                <select
                  value={slotNo}
                  onChange={(e) => setSlotNo(Number(e.target.value))}
                  className="px-2 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
                >
                  {(nonBreakSlots.length > 0 ? nonBreakSlots : [{ slotNo: 1, label: 'Period 1' }]).map((sl) => (
                    <option key={sl.slotNo} value={sl.slotNo}>
                      {sl.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="Subject"
                  className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Counts Strip + Bulk Action */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
        <div className="bento-card p-3.5 rounded-2xl">
          <span className="text-stone-500">Total Scholars</span>
          <strong className="block text-lg font-display font-extrabold text-stone-900">{counts.total}</strong>
        </div>
        <div className="bento-card p-3.5 rounded-2xl">
          <span className="text-emerald-700 font-semibold">Present (P)</span>
          <strong className="block text-lg font-display font-extrabold text-emerald-700">{counts.P}</strong>
        </div>
        <div className="bento-card p-3.5 rounded-2xl">
          <span className="text-rose-700 font-semibold">Absent (A)</span>
          <strong className="block text-lg font-display font-extrabold text-rose-700">{counts.A}</strong>
        </div>
        <div className="bento-card p-3.5 rounded-2xl">
          <span className="text-amber-700 font-semibold">Late (L)</span>
          <strong className="block text-lg font-display font-extrabold text-amber-700">{counts.L}</strong>
        </div>
        <div className="bento-card p-3.5 rounded-2xl">
          <span className="text-indigo-700 font-semibold">Approved Leave (LV)</span>
          <strong className="block text-lg font-display font-extrabold text-indigo-700">{counts.LV}</strong>
        </div>
      </div>

      {/* Student Roll Call Table */}
      <div className="bento-card p-6 rounded-[26px] space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-stone-600">
            {currentClass?.name || 'Class'} - Section {sectionName} &bull; {records.length} student(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={records.length === 0 || currentYear?.isLocked}
              onClick={markAllPresent}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Mark All Present
            </button>
            <button
              type="button"
              disabled={saving || records.length === 0 || currentYear?.isLocked}
              onClick={handleSaveAttendance}
              className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              {currentYear?.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5 text-teal-300" />}
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading class roll list...</div>
        ) : records.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No students enrolled in {currentClass?.name} - Section {sectionName} for FY {currentYear?.label}.
          </div>
        ) : (
          <table className="w-full text-left text-xs min-w-[720px]">
            <thead>
              <tr className="bg-stone-50 text-stone-500 uppercase text-[11px] border-y border-stone-200/80">
                <th className="py-3 px-3">Roll #</th>
                <th className="py-3 px-3">Student &amp; Adm No.</th>
                <th className="py-3 px-3">Mark Status</th>
                <th className="py-3 px-3">Note / Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 tabular-nums">
              {records.map((rec) => (
                <tr key={rec.studentId} className="hover:bg-stone-50/70">
                  <td className="py-3 px-3 font-mono font-bold text-stone-800">#{rec.rollNo}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-stone-900">{rec.studentName}</div>
                    <div className="text-[11px] text-stone-500">
                      {rec.admissionNo} {rec.guardianPhone ? `• ${rec.guardianPhone}` : ''}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="inline-flex gap-1.5">
                      {STATUS_BUTTONS.map((btn) => {
                        const active = rec.status === btn.key;
                        return (
                          <button
                            type="button"
                            key={btn.key}
                            onClick={() => setStudentStatus(rec.studentId, btn.key)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                              active
                                ? btn.cls
                                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                            }`}
                          >
                            {btn.key}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <input
                      type="text"
                      value={rec.remarks || ''}
                      onChange={(e) => setStudentRemarks(rec.studentId, e.target.value)}
                      placeholder="Optional note..."
                      className="w-full px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:bg-white"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
