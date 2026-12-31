import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, ShieldAlert } from 'lucide-react';
import { useExamPortal } from '../context/ExamPortalContext';
import {
  applyGraceModeration,
  fetchExamSchedules,
  fetchMarksSheet
} from '../services/examPortalApi';

export function ModerationPage() {
  const { selectedYearId, activeYear, terms, classes, notify } = useExamPortal();

  const [examTermId, setExamTermId] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState('');
  const [sectionName, setSectionName] = useState('A');
  const [rows, setRows] = useState([]);
  const [graceMarks, setGraceMarks] = useState(2);
  const [moderationNote, setModerationNote] = useState('Borderline Moderation Audit');
  const [selectedMarkIds, setSelectedMarkIds] = useState([]);

  useEffect(() => {
    if (!examTermId && terms.length > 0) setExamTermId(terms[0]._id);
  }, [terms, examTermId]);

  useEffect(() => {
    if (!selectedYearId || !examTermId) return;
    fetchExamSchedules({ financialYearId: selectedYearId, examTermId, limit: 80 })
      .then((res) => {
        const list = res.data || [];
        setSchedules(list);
        if (list.length > 0 && !list.some((s) => s._id === selectedScheduleId)) {
          setSelectedScheduleId(list[0]._id);
        }
      })
      .catch((err) => notify(err.message));
  }, [selectedYearId, examTermId]);

  const activeSchedule = schedules.find((s) => s._id === selectedScheduleId) || null;
  const matchedClass = classes.find((c) => c._id === activeSchedule?.classId);
  const sections = matchedClass?.sections?.length
    ? matchedClass.sections.map((s) => s.name)
    : ['A', 'B'];

  const loadRows = () => {
    if (!selectedScheduleId) return;
    fetchMarksSheet({ examScheduleId: selectedScheduleId, sectionName })
      .then((data) => {
        setRows((data.rows || []).filter((r) => r.examMarkId));
        setSelectedMarkIds([]);
      })
      .catch((err) => notify(err.message));
  };

  useEffect(() => {
    loadRows();
  }, [selectedScheduleId, sectionName]);

  const toggleSelect = (markId) => {
    setSelectedMarkIds((prev) =>
      prev.includes(markId) ? prev.filter((id) => id !== markId) : [...prev, markId]
    );
  };

  const handleApplyGrace = async (e) => {
    e.preventDefault();
    if (selectedMarkIds.length === 0) {
      notify('Select at least one graded student row first.');
      return;
    }
    try {
      const res = await applyGraceModeration({
        examMarkIds: selectedMarkIds,
        graceMarks: Number(graceMarks),
        moderationNote
      });
      notify(res.message);
      loadRows();
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bento-card p-4 rounded-2xl flex flex-wrap items-center gap-3 text-xs">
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

        <select
          value={selectedScheduleId}
          onChange={(e) => setSelectedScheduleId(e.target.value)}
          className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
        >
          {schedules.length === 0 && <option value="">No Scheduled Papers</option>}
          {schedules.map((s) => (
            <option key={s._id} value={s._id}>
              {s.className} &bull; {s.subjectName}
            </option>
          ))}
        </select>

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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleApplyGrace}
          className="lg:col-span-4 bento-card p-6 rounded-[26px] space-y-4 text-xs self-start"
        >
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-teal-700" />
            Grace Marks Moderation
          </h3>
          <p className="text-stone-500">
            Select borderline candidates in the table to grant audited grace marks (0 to 25 max).
          </p>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Grace Marks</label>
            <input
              type="number"
              min="0"
              max="25"
              required
              value={graceMarks}
              onChange={(e) => setGraceMarks(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 font-bold"
            />
          </div>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Moderation Audit Reason *</label>
            <input
              type="text"
              required
              value={moderationNote}
              onChange={(e) => setModerationNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
            />
          </div>

          <button
            type="submit"
            disabled={activeYear?.isLocked || selectedMarkIds.length === 0}
            className="w-full py-3 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white font-bold disabled:opacity-50 cursor-pointer"
          >
            Apply to {selectedMarkIds.length} Selected
          </button>
        </form>

        <div className="lg:col-span-8 bento-card p-6 rounded-[26px] space-y-4">
          <h3 className="text-base font-display font-extrabold text-stone-900">
            Saved Marks Audit Table ({rows.length})
          </h3>

          {rows.length === 0 ? (
            <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500 flex flex-col items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-stone-400" />
              <span>No saved mark entries found for this section yet. Enter marks first in Marks Control.</span>
            </div>
          ) : (
            <div className="overflow-x-auto border border-stone-200 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600">
                  <tr>
                    <th className="px-3 py-2.5">Select</th>
                    <th className="px-3 py-2.5">Student</th>
                    <th className="px-3 py-2.5 text-center">Base Marks</th>
                    <th className="px-3 py-2.5 text-center">Grace</th>
                    <th className="px-3 py-2.5 text-center">Total / Grade</th>
                    <th className="px-3 py-2.5">Audit Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {rows.map((r) => (
                    <tr key={r.examMarkId} className="hover:bg-stone-50/70">
                      <td className="px-3 py-2.5">
                        <input
                          type="checkbox"
                          disabled={r.isAbsent}
                          checked={selectedMarkIds.includes(r.examMarkId)}
                          onChange={() => toggleSelect(r.examMarkId)}
                          className="rounded text-teal-700 cursor-pointer"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-stone-900">
                          #{r.rollNo} {r.studentName}
                        </div>
                        <div className="text-[10px] font-mono text-stone-400">{r.admissionNo}</div>
                      </td>
                      <td className="px-3 py-2.5 text-center tabular-nums">
                        {r.isAbsent ? 'AB' : r.marksObtained + r.practicalMarks}
                      </td>
                      <td className="px-3 py-2.5 text-center font-bold text-amber-700 tabular-nums">
                        {r.graceMarks > 0 ? `+${r.graceMarks}` : '0'}
                      </td>
                      <td className="px-3 py-2.5 text-center font-bold text-stone-900">
                        {r.totalMarks} ({r.grade})
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-stone-500">
                        {r.moderationNote || '-'}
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
