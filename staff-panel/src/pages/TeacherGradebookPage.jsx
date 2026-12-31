import React, { useEffect, useState } from 'react';
import { Award, Lock, Unlock, Save } from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { fetchTeacherGradebook, saveTeacherGradebookMarks } from '../services/staffPortalApi';

export function TeacherGradebookPage() {
  const { selectedYearId, currentYear, notify } = useStaffPortal();

  const [terms, setTerms] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedTermId, setSelectedTermId] = useState('');
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [sectionName, setSectionName] = useState('A');
  const [sheet, setSheet] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadGradebook = (schedId = selectedScheduleId, sec = sectionName) => {
    if (!selectedYearId) return;
    setLoading(true);
    fetchTeacherGradebook({
      financialYearId: selectedYearId,
      examScheduleId: schedId,
      sectionName: sec
    })
      .then((data) => {
        const nextTerms = data?.terms || [];
        const nextSchedules = data?.schedules || [];
        setTerms(nextTerms);
        setSchedules(nextSchedules);
        setClasses(data?.classes || []);

        if (!selectedTermId && nextTerms.length > 0) {
          setSelectedTermId(nextTerms[0]._id);
        }
        if (data?.sheet) {
          setSheet(data.sheet);
          setEntries(data.sheet.rows || []);
        } else {
          setSheet(null);
          setEntries([]);
        }
      })
      .catch((err) => notify(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadGradebook('', sectionName);
  }, [selectedYearId]);

  const termSchedules = schedules.filter(
    (s) => !selectedTermId || String(s.examTermId) === String(selectedTermId)
  );

  useEffect(() => {
    if (termSchedules.length > 0 && !termSchedules.some((s) => s._id === selectedScheduleId)) {
      setSelectedScheduleId(termSchedules[0]._id);
    } else if (termSchedules.length === 0) {
      setSelectedScheduleId('');
      setSheet(null);
      setEntries([]);
    }
  }, [selectedTermId, schedules]);

  const activeSchedule = termSchedules.find((s) => s._id === selectedScheduleId) || null;
  const matchedClass = classes.find((c) => c._id === activeSchedule?.classId);
  const availableSections = matchedClass?.sections?.length
    ? matchedClass.sections.map((s) => s.name)
    : ['A', 'B'];

  useEffect(() => {
    if (selectedScheduleId) {
      loadGradebook(selectedScheduleId, sectionName);
    }
  }, [selectedScheduleId, sectionName]);

  const activeTerm = terms.find((t) => t._id === selectedTermId) || sheet?.term || null;
  const isLocked = Boolean(currentYear?.isLocked) || (activeTerm && !activeTerm.marksEntryOpen);

  const handleField = (idx, field, val) => {
    setEntries((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  };

  const handleSave = async () => {
    if (!selectedScheduleId || entries.length === 0 || isLocked) return;
    setSaving(true);
    try {
      const res = await saveTeacherGradebookMarks({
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
      });
      notify(res.message);
      loadGradebook(selectedScheduleId, sectionName);
    } catch (err) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bento-card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedTermId}
            onChange={(e) => setSelectedTermId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-bold text-stone-900"
          >
            {terms.length === 0 && <option value="">No Exam Terms</option>}
            {terms.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.code})
              </option>
            ))}
          </select>

          {termSchedules.length > 0 && (
            <select
              value={selectedScheduleId}
              onChange={(e) => setSelectedScheduleId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
            >
              {termSchedules.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.className} &bull; {s.subjectName}
                </option>
              ))}
            </select>
          )}

          {termSchedules.length > 0 && (
            <select
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
            >
              {availableSections.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          )}
        </div>

        {activeTerm && (
          <span
            className={`px-3 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1.5 ${
              activeTerm.marksEntryOpen
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {activeTerm.marksEntryOpen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            {activeTerm.marksEntryOpen
              ? 'Marks Entry Window Open'
              : 'Window Locked by Exam Controller'}
          </span>
        )}
      </div>

      <div className="bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-teal-700" />
              {sheet?.schedule
                ? `${sheet.schedule.className}-${sectionName} • ${sheet.schedule.subjectName}`
                : 'Exam Marks Entry'}
            </h3>
            {sheet?.schedule && (
              <p className="text-xs text-stone-500">
                Max Theory: {sheet.schedule.maxMarks}
                {sheet.schedule.practicalMaxMarks > 0
                  ? ` + Practical: ${sheet.schedule.practicalMaxMarks}`
                  : ''}{' '}
                &bull; Passing: {sheet.schedule.passingMarks}
              </p>
            )}
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              disabled={saving || isLocked}
              onClick={handleSave}
              className="px-4 py-2.5 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Submitting...' : 'Submit Subject Marks'}
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-stone-500">Loading exam gradebook...</div>
        ) : entries.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500">
            No scheduled exam papers or enrolled students found for your assigned classes.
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
                    <th className="px-3 py-2.5">Practical ({sheet.schedule.practicalMaxMarks})</th>
                  )}
                  <th className="px-3 py-2.5 text-center">Absent</th>
                  <th className="px-3 py-2.5 text-center">Grade</th>
                  <th className="px-3 py-2.5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {entries.map((row, idx) => (
                  <tr key={row.studentId} className="hover:bg-stone-50/70">
                    <td className="px-3 py-2.5 font-bold text-stone-900">#{row.rollNo}</td>
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-stone-900">{row.studentName}</div>
                      <div className="text-[10px] font-mono text-stone-400">{row.admissionNo}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min="0"
                        max={sheet?.schedule?.maxMarks || 100}
                        disabled={isLocked || row.isAbsent}
                        value={row.isAbsent ? 0 : row.marksObtained}
                        onChange={(e) => handleField(idx, 'marksObtained', e.target.value)}
                        className="w-20 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 font-bold disabled:opacity-45"
                      />
                    </td>
                    {Number(sheet?.schedule?.practicalMaxMarks || 0) > 0 && (
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="0"
                          max={sheet.schedule.practicalMaxMarks}
                          disabled={isLocked || row.isAbsent}
                          value={row.isAbsent ? 0 : row.practicalMarks}
                          onChange={(e) => handleField(idx, 'practicalMarks', e.target.value)}
                          className="w-20 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 font-bold disabled:opacity-45"
                        />
                      </td>
                    )}
                    <td className="px-3 py-2.5 text-center">
                      <input
                        type="checkbox"
                        disabled={isLocked}
                        checked={row.isAbsent}
                        onChange={(e) => handleField(idx, 'isAbsent', e.target.checked)}
                        className="rounded text-rose-600 cursor-pointer"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-center font-display font-extrabold text-teal-900">
                      {row.grade || '-'}
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="text"
                        disabled={isLocked}
                        value={row.remarks || ''}
                        onChange={(e) => handleField(idx, 'remarks', e.target.value)}
                        placeholder="Optional note"
                        className="w-36 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 disabled:opacity-45"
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
  );
}
