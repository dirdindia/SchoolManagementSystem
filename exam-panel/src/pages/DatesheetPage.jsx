import React, { useEffect, useState } from 'react';
import { CalendarPlus, Trash2, AlertTriangle } from 'lucide-react';
import { useExamPortal } from '../context/ExamPortalContext';
import {
  fetchExamSchedules,
  upsertExamSchedule,
  deleteExamSchedule
} from '../services/examPortalApi';

export function DatesheetPage() {
  const { selectedYearId, activeYear, terms, classes, subjects, notify } = useExamPortal();

  const [selectedTermId, setSelectedTermId] = useState('');
  const [filterClassId, setFilterClassId] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [clashWarning, setClashWarning] = useState('');

  const [form, setForm] = useState({
    classId: '',
    subjectId: '',
    examDate: '',
    startTime: '09:00',
    endTime: '12:00',
    shift: 'Morning',
    maxMarks: 100,
    passingMarks: 33,
    practicalMaxMarks: 0,
    roomHint: 'Main Examination Block'
  });

  useEffect(() => {
    if (!selectedTermId && terms.length > 0) {
      setSelectedTermId(terms[0]._id);
    }
  }, [terms, selectedTermId]);

  useEffect(() => {
    if (!form.classId && classes.length > 0) {
      setForm((prev) => ({ ...prev, classId: classes[0]._id }));
    }
  }, [classes, form.classId]);

  useEffect(() => {
    if (!form.subjectId && subjects.length > 0) {
      setForm((prev) => ({ ...prev, subjectId: subjects[0]._id }));
    }
  }, [subjects, form.subjectId]);

  const loadSchedules = () => {
    if (!selectedYearId || !selectedTermId) return;
    setLoading(true);
    fetchExamSchedules({
      financialYearId: selectedYearId,
      examTermId: selectedTermId,
      classId: filterClassId,
      page: 1,
      limit: 60
    })
      .then((res) => setSchedules(res.data || []))
      .catch((err) => notify(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSchedules();
  }, [selectedYearId, selectedTermId, filterClassId]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedTermId || activeYear?.isLocked) return;
    setClashWarning('');
    try {
      const res = await upsertExamSchedule({
        ...form,
        financialYearId: selectedYearId,
        examTermId: selectedTermId,
        maxMarks: Number(form.maxMarks),
        passingMarks: Number(form.passingMarks),
        practicalMaxMarks: Number(form.practicalMaxMarks || 0)
      });
      if (res.warning) setClashWarning(res.warning);
      notify(res.message);
      loadSchedules();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this paper from datesheet?')) return;
    try {
      const res = await deleteExamSchedule(id);
      notify(res.message);
      loadSchedules();
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="bento-card p-4 rounded-2xl flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-stone-600">Exam Term:</span>
          <select
            value={selectedTermId}
            onChange={(e) => setSelectedTermId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-bold text-stone-900"
          >
            {terms.length === 0 && <option value="">No Terms Yet</option>}
            {terms.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.code})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold text-stone-600">Filter Class:</span>
          <select
            value={filterClassId}
            onChange={(e) => setFilterClassId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-800"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {clashWarning && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-2 font-semibold">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>Schedule Clash Warning: {clashWarning}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 bento-card p-6 rounded-[26px] space-y-3.5 text-xs self-start"
        >
          <h3 className="text-base font-display font-extrabold text-stone-900">
            Schedule Subject Paper
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-700 block mb-1">Class *</label>
              <select
                required
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              >
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">Subject *</label>
              <select
                required
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              >
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-700 block mb-1">Exam Date *</label>
              <input
                type="date"
                required
                value={form.examDate}
                onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">Shift</label>
              <select
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              >
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-700 block mb-1">Start Time</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">End Time</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="font-bold text-stone-700 block mb-1">Theory Max</label>
              <input
                type="number"
                min="1"
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">Practical</label>
              <input
                type="number"
                min="0"
                value={form.practicalMaxMarks}
                onChange={(e) => setForm({ ...form, practicalMaxMarks: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">Pass Marks</label>
              <input
                type="number"
                min="0"
                value={form.passingMarks}
                onChange={(e) => setForm({ ...form, passingMarks: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-stone-50 border border-stone-200"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Room / Block Hint</label>
            <input
              type="text"
              value={form.roomHint}
              onChange={(e) => setForm({ ...form, roomHint: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedTermId || activeYear?.isLocked}
            className="w-full py-3 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" /> Save to Datesheet
          </button>
        </form>

        <div className="lg:col-span-8 bento-card p-6 rounded-[26px] space-y-4">
          <h3 className="text-base font-display font-extrabold text-stone-900">
            Examination Datesheet ({schedules.length} Papers)
          </h3>

          {loading ? (
            <div className="p-8 text-center text-xs text-stone-500">Loading schedules...</div>
          ) : schedules.length === 0 ? (
            <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500">
              No subjects scheduled for the selected filters yet.
            </div>
          ) : (
            <div className="overflow-x-auto border border-stone-200 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-[10px] uppercase font-bold text-stone-600">
                  <tr>
                    <th className="px-3.5 py-2.5">Date &amp; Shift</th>
                    <th className="px-3.5 py-2.5">Class</th>
                    <th className="px-3.5 py-2.5">Subject</th>
                    <th className="px-3.5 py-2.5">Max / Pass</th>
                    <th className="px-3.5 py-2.5">Room</th>
                    <th className="px-3.5 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {schedules.map((s) => (
                    <tr key={s._id} className="hover:bg-stone-50/70">
                      <td className="px-3.5 py-3">
                        <div className="font-bold text-stone-900">
                          {new Date(s.examDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {s.startTime} - {s.endTime} ({s.shift})
                        </div>
                      </td>
                      <td className="px-3.5 py-3 font-bold text-teal-900">{s.className}</td>
                      <td className="px-3.5 py-3">
                        <div className="font-bold text-stone-900">{s.subjectName}</div>
                        <div className="text-[10px] font-mono text-stone-400">{s.subjectCode}</div>
                      </td>
                      <td className="px-3.5 py-3 tabular-nums">
                        <span className="font-bold text-stone-900">
                          {s.maxMarks}
                          {s.practicalMaxMarks > 0 ? `+${s.practicalMaxMarks}` : ''}
                        </span>
                        <span className="text-stone-400"> / {s.passingMarks}</span>
                      </td>
                      <td className="px-3.5 py-3 text-stone-600">{s.roomHint}</td>
                      <td className="px-3.5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(s._id)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-stone-400 hover:text-rose-700 cursor-pointer"
                          title="Delete paper"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
