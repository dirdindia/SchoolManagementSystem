import React, { useEffect, useState } from 'react';
import { Lock, Unlock, Save, ClipboardCheck } from 'lucide-react';
import { useExamPortal } from '../context/ExamPortalContext';
import {
  fetchExamSchedules,
  fetchMarksProgress,
  fetchMarksSheet,
  saveMarksSheet,
  toggleExamTerm
} from '../services/examPortalApi';

export function MarksControlPage() {
  const { selectedYearId, activeYear, terms, classes, loadBootstrap, notify } = useExamPortal();

  const [examTermId, setExamTermId] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [progress, setProgress] = useState([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [sectionName, setSectionName] = useState('A');
  const [sheet, setSheet] = useState(null);
  const [entries, setEntries] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!examTermId && terms.length > 0) {
      setExamTermId(terms[0]._id);
    }
  }, [terms, examTermId]);

  const currentTerm = terms.find((t) => t._id === examTermId) || null;

  const loadTermData = () => {
    if (!selectedYearId || !examTermId) return;
    Promise.all([
      fetchExamSchedules({ financialYearId: selectedYearId, examTermId, limit: 80 }),
      fetchMarksProgress(examTermId)
    ])
      .then(([schedRes, progRows]) => {
        const list = schedRes.data || [];
        setSchedules(list);
        setProgress(progRows || []);
        if (list.length > 0 && !list.some((s) => s._id === selectedScheduleId)) {
          setSelectedScheduleId(list[0]._id);
        } else if (list.length === 0) {
          setSelectedScheduleId('');
          setSheet(null);
          setEntries([]);
        }
      })
      .catch((err) => notify(err.message));
  };

  useEffect(() => {
    loadTermData();
  }, [selectedYearId, examTermId]);

  const activeSchedule = schedules.find((s) => s._id === selectedScheduleId) || null;
  const matchedClass = classes.find((c) => c._id === activeSchedule?.classId);
  const sections = matchedClass?.sections?.length
    ? matchedClass.sections.map((sec) => sec.name)
    : ['A', 'B'];

  useEffect(() => {
    if (sections.length > 0 && !sections.includes(sectionName)) {
      setSectionName(sections[0]);
    }
  }, [selectedScheduleId, classes]);

  const loadSheet = () => {
    if (!selectedScheduleId || !sectionName) return;
    fetchMarksSheet({ examScheduleId: selectedScheduleId, sectionName })
      .then((data) => {
        setSheet(data);
        setEntries(
          (data.rows || []).map((r) => ({
            studentId: r.studentId,
            enrollmentId: r.enrollmentId,
            rollNo: r.rollNo,
            admissionNo: r.admissionNo,
            studentName: r.studentName,
            marksObtained: r.marksObtained,
            practicalMarks: r.practicalMarks,
            graceMarks: r.graceMarks,
            grade: r.grade,
            isAbsent: r.isAbsent,
            remarks: r.remarks || ''
          }))
        );
      })
      .catch((err) => notify(err.message));
  };

  useEffect(() => {
    loadSheet();
  }, [selectedScheduleId, sectionName]);

  const handleToggleWindow = async () => {
    if (!currentTerm || activeYear?.isLocked) return;
    try {
      const res = await toggleExamTerm(currentTerm._id, {
        marksEntryOpen: !currentTerm.marksEntryOpen
      });
      notify(res.message);
      loadBootstrap();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleFieldChange = (idx, field, value) => {
    setEntries((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const handleSaveMarks = async () => {
    if (!selectedScheduleId || entries.length === 0 || activeYear?.isLocked) return;
    setSaving(true);
    try {
      const payload = {
        examScheduleId: selectedScheduleId,
        sectionName,
        entries: entries.map((e) => ({
          studentId: e.studentId,
          enrollmentId: e.enrollmentId,
          marksObtained: Number(e.marksObtained || 0),
          practicalMarks: Number(e.practicalMarks || 0),
          isAbsent: Boolean(e.isAbsent),
          remarks: e.remarks || ''
        }))
      };
      const res = await saveMarksSheet(payload);
      notify(res.message);
      loadSheet();
      loadTermData();
      loadBootstrap();
    } catch (err) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Control Header */}
      <div className="bento-card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={examTermId}
            onChange={(e) => setExamTermId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-bold text-stone-900"
          >
            {terms.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.code})
              </option>
            ))}
          </select>

          {schedules.length > 0 && (
            <select
              value={selectedScheduleId}
              onChange={(e) => setSelectedScheduleId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
            >
              {schedules.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.className} &bull; {s.subjectName}
                </option>
              ))}
            </select>
          )}

          {schedules.length > 0 && (
            <select
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
            >
              {sections.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          )}
        </div>

        {currentTerm && (
          <button
            type="button"
            disabled={activeYear?.isLocked}
            onClick={handleToggleWindow}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              currentTerm.marksEntryOpen
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
          >
            {currentTerm.marksEntryOpen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {currentTerm.marksEntryOpen
              ? 'Teacher Entry Open (Click to Lock)'
              : 'Teacher Entry Locked (Click to Open)'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Progress tracker */}
        <div className="lg:col-span-4 bento-card p-5 rounded-[26px] space-y-3 self-start">
          <h3 className="text-sm font-display font-extrabold text-stone-900">
            Subject Submission Progress
          </h3>
          {progress.length === 0 ? (
            <p className="text-xs text-stone-500">No datesheet papers scheduled yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {progress.map((p) => (
                <button
                  type="button"
                  key={p._id}
                  onClick={() => setSelectedScheduleId(p._id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-colors cursor-pointer ${
                    p._id === selectedScheduleId
                      ? 'bg-teal-50/70 border-teal-300'
                      : 'bg-stone-50 border-stone-200 hover:bg-stone-100/70'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                    <span>
                      {p.className} &bull; {p.subjectName}
                    </span>
                    <span className="tabular-nums text-teal-800">{p.completionPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full bg-teal-600 rounded-full"
                      style={{ width: `${p.completionPct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-stone-500 mt-1">
                    {p.enteredCount} / {p.totalStudents} students graded
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Marks Sheet Editor */}
        <div className="lg:col-span-8 bento-card p-6 rounded-[26px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-teal-700" />
                {sheet?.schedule
                  ? `${sheet.schedule.className}-${sectionName} • ${sheet.schedule.subjectName}`
                  : 'Marks Entry Sheet'}
              </h3>
              {sheet?.schedule && (
                <p className="text-xs text-stone-500">
                  Max Theory: {sheet.schedule.maxMarks}
                  {sheet.schedule.practicalMaxMarks > 0
                    ? ` + Practical: ${sheet.schedule.practicalMaxMarks}`
                    : ''}{' '}
                  &bull; Pass Threshold: {sheet.schedule.passingMarks}
                </p>
              )}
            </div>

            {entries.length > 0 && (
              <button
                type="button"
                disabled={saving || activeYear?.isLocked}
                onClick={handleSaveMarks}
                className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving Marks...' : 'Save Marks Sheet'}
              </button>
            )}
          </div>

          {entries.length === 0 ? (
            <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500">
              Select a scheduled subject paper with enrolled students in this section to enter marks.
            </div>
          ) : (
            <div className="overflow-x-auto border border-stone-200 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600">
                  <tr>
                    <th className="px-3 py-2.5">Roll</th>
                    <th className="px-3 py-2.5">Student</th>
                    <th className="px-3 py-2.5">Theory ({sheet?.schedule?.maxMarks})</th>
                    {Number(sheet?.schedule?.practicalMaxMarks || 0) > 0 && (
                      <th className="px-3 py-2.5">
                        Practical ({sheet.schedule.practicalMaxMarks})
                      </th>
                    )}
                    <th className="px-3 py-2.5 text-center">Absent</th>
                    <th className="px-3 py-2.5 text-center">Grade</th>
                    <th className="px-3 py-2.5">Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {entries.map((row, idx) => (
                    <tr key={row.studentId} className="hover:bg-stone-50/70">
                      <td className="px-3 py-2.5 font-bold text-stone-800">#{row.rollNo}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-stone-900">{row.studentName}</div>
                        <div className="text-[10px] font-mono text-stone-400">{row.admissionNo}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="0"
                          max={sheet?.schedule?.maxMarks || 100}
                          disabled={row.isAbsent}
                          value={row.isAbsent ? 0 : row.marksObtained}
                          onChange={(e) => handleFieldChange(idx, 'marksObtained', e.target.value)}
                          className="w-20 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 font-bold text-stone-900 disabled:opacity-40"
                        />
                      </td>
                      {Number(sheet?.schedule?.practicalMaxMarks || 0) > 0 && (
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min="0"
                            max={sheet.schedule.practicalMaxMarks}
                            disabled={row.isAbsent}
                            value={row.isAbsent ? 0 : row.practicalMarks}
                            onChange={(e) =>
                              handleFieldChange(idx, 'practicalMarks', e.target.value)
                            }
                            className="w-20 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 font-bold text-stone-900 disabled:opacity-40"
                          />
                        </td>
                      )}
                      <td className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={row.isAbsent}
                          onChange={(e) => handleFieldChange(idx, 'isAbsent', e.target.checked)}
                          className="rounded text-rose-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-center font-display font-extrabold text-teal-900">
                        {row.grade || '-'}
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="text"
                          placeholder="Optional"
                          value={row.remarks}
                          onChange={(e) => handleFieldChange(idx, 'remarks', e.target.value)}
                          className="w-32 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-stone-800"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
