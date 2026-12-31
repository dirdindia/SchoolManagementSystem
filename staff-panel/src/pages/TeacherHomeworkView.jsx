import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Lock, PlusCircle, Trash2 } from 'lucide-react';
import { useStaffPortal } from '../context/StaffPortalContext';
import { createHomework, deleteHomework, fetchHomework } from '../services/staffPortalApi';

export function TeacherHomeworkView() {
  const { currentYear, selectedYearId, classes, subjectAllocations, notify: onNotify } = useStaffPortal();
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pag, setPag] = useState({ page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    classId: classes[0]?._id || '',
    sectionName: classes[0]?.sections?.[0]?.name || 'A',
    subjectName: subjectAllocations[0]?.subjectName || '',
    title: '',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    description: ''
  });

  useEffect(() => {
    if (!form.classId && classes.length > 0) {
      setForm((prev) => ({
        ...prev,
        classId: classes[0]._id,
        sectionName: classes[0]?.sections?.[0]?.name || 'A',
        subjectName: prev.subjectName || subjectAllocations[0]?.subjectName || ''
      }));
    }
  }, [classes, subjectAllocations, form.classId]);

  async function loadHomework() {
    if (!selectedYearId) return;
    setLoading(true);
    try {
      const res = await fetchHomework({ financialYearId: selectedYearId, page, limit: 8 });
      setRows(res.data || []);
      setPag(res.pagination || { page: 1, totalPages: 1, total: 0, hasNext: false, hasPrev: false });
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomework();
  }, [selectedYearId, page]);

  const currentClass = classes.find((c) => c._id === form.classId);
  const sectionOptions = currentClass?.sections?.length
    ? currentClass.sections.map((s) => s.name)
    : ['A'];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedYearId || !form.classId || !form.subjectName.trim() || !form.title.trim()) {
      onNotify?.('Please fill Class, Subject, Homework Title and Due Date.');
      return;
    }
    setSaving(true);
    try {
      const res = await createHomework({
        financialYearId: selectedYearId,
        ...form
      });
      onNotify?.(res.message || 'Homework assigned!');
      setForm((prev) => ({ ...prev, title: '', description: '' }));
      setPage(1);
      await loadHomework();
    } catch (err) {
      onNotify?.(err.message || 'Failed to assign homework');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteHomework(id);
      onNotify?.('Homework deleted.');
      await loadHomework();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete homework');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-4 text-xs"
      >
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-teal-700" /> Assign Class Homework
          </h3>
          <p className="text-[11px] text-stone-500">
            Creates an instant homework alert in Student Panel Bell &amp; Homework tab.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-stone-700 mb-1">Class *</label>
            <select
              value={form.classId}
              onChange={(e) => {
                const cls = classes.find((c) => c._id === e.target.value);
                setForm({ ...form, classId: e.target.value, sectionName: cls?.sections?.[0]?.name || 'A' });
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
            <label className="block font-bold text-stone-700 mb-1">Section *</label>
            <select
              value={form.sectionName}
              onChange={(e) => setForm({ ...form, sectionName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
            >
              {sectionOptions.map((s) => (
                <option key={s} value={s}>
                  Sec {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-stone-700 mb-1">Subject *</label>
            <input
              type="text"
              required
              value={form.subjectName}
              onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
              placeholder="e.g. Mathematics"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            />
          </div>
          <div>
            <label className="block font-bold text-stone-700 mb-1">Due Date *</label>
            <input
              type="date"
              required
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Homework Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Chapter 4 Trigonometry Worksheet"
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <div>
          <label className="block font-bold text-stone-700 mb-1">Instructions / Notes</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Solve questions 1 to 10 in fair notebook..."
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
          />
        </div>

        <button
          type="submit"
          disabled={saving || currentYear?.isLocked}
          className="w-full py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          {currentYear?.isLocked && <Lock className="w-3.5 h-3.5" />}
          {saving ? 'Assigning...' : 'Assign & Notify Students'}
        </button>
      </form>

      <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-700" />
            Assigned Homework Diary ({pag.total})
          </h3>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading homework...</div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-xs text-stone-500">
            No homework assigned for FY {currentYear?.label} yet.
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {rows.map((hw) => (
              <div
                key={hw._id}
                className="p-4 rounded-2xl bg-stone-50/90 border border-stone-200/80 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                      {hw.className}-{hw.sectionName} &bull; {hw.subjectName}
                    </span>
                    <span className="text-[11px] font-bold text-orange-700">Due: {hw.dueDate}</span>
                  </div>
                  <div className="text-sm font-bold text-stone-900">{hw.title}</div>
                  {hw.description && <p className="text-xs text-stone-600">{hw.description}</p>}
                  <div className="text-[10px] text-stone-400">By {hw.assignedByName}</div>
                </div>
                {!currentYear?.isLocked && (
                  <button
                    type="button"
                    onClick={() => handleDelete(hw._id)}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                    title="Delete Homework"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {pag.totalPages > 1 && (
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>
              Page {pag.page} of {pag.totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!pag.hasPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!pag.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-xl border border-stone-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
