import React, { useEffect, useState } from 'react';
import { Award, Plus, Pencil, Trash2, Sparkles, X, Check } from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import {
  fetchGradingScales,
  loadDefaultCbsePreset,
  createGradeRule,
  updateGradeRule,
  deleteGradeRule
} from '../services/gradingApi';

const emptyGradeForm = {
  grade: '',
  minMarks: 91,
  maxMarks: 100,
  gradePoint: 10,
  remark: '',
  isPass: true
};

export function GradingTemplatesPage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [scales, setScales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [gradeModalOpen, setGradeModalOpen] = useState(false);
  const [editingGradeId, setEditingGradeId] = useState(null);
  const [gradeForm, setGradeForm] = useState(emptyGradeForm);

  const loadData = async () => {
    try {
      setLoading(true);
      const list = await fetchGradingScales();
      setScales(list || []);
    } catch (err) {
      showAlert(err.message || 'Failed to load grading scale.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLoadDefaults = async () => {
    const ok = await confirmAction({
      title: 'Load Standard CBSE Grading Scale?',
      message: 'Add standard CBSE 9-point grading rules (A1 to E) to your setup?',
      confirmText: 'Load CBSE Defaults',
      cancelText: 'Cancel'
    });
    if (!ok) return;

    try {
      setSaving(true);
      const res = await loadDefaultCbsePreset();
      showAlert(res.message, 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to load defaults.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const openAddGrade = () => {
    setEditingGradeId(null);
    setGradeForm(emptyGradeForm);
    setGradeModalOpen(true);
  };

  const openEditGrade = (g) => {
    setEditingGradeId(g._id);
    setGradeForm({
      grade: g.grade,
      minMarks: g.minMarks,
      maxMarks: g.maxMarks,
      gradePoint: g.gradePoint,
      remark: g.remark || '',
      isPass: g.isPass !== false
    });
    setGradeModalOpen(true);
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        grade: gradeForm.grade.trim().toUpperCase(),
        minMarks: Number(gradeForm.minMarks),
        maxMarks: Number(gradeForm.maxMarks),
        gradePoint: Number(gradeForm.gradePoint),
        remark: gradeForm.remark.trim(),
        isPass: Boolean(gradeForm.isPass)
      };

      const res = editingGradeId
        ? await updateGradeRule(editingGradeId, payload)
        : await createGradeRule(payload);

      showAlert(res.message, 'success');
      setGradeModalOpen(false);
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Could not save grade rule.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGrade = async (g) => {
    const ok = await confirmAction({
      title: `Delete Grade ${g.grade}?`,
      message: `Remove grade ${g.grade} (${g.minMarks}-${g.maxMarks}%) from grading scale?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      const res = await deleteGradeRule(g._id);
      showAlert(res.message, 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bento-card p-6 rounded-[26px] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div>
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-teal-700" />
              Global Grading Scale Setup ({scales.length} Rules)
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Define marks range, grade labels (A1–E), grade points & pass benchmark used across exams
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleLoadDefaults}
              className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load CBSE Standard</span>
            </button>

            <button
              type="button"
              onClick={openAddGrade}
              className="px-4 py-2 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-teal-300" /> Add Grade
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs font-semibold text-stone-500">
            Loading grading scale...
          </div>
        ) : scales.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
            No grading rules added yet. Click <strong>Add Grade</strong> or <strong>Load CBSE Standard</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[11px] border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4">Marks Range (%)</th>
                  <th className="py-3 px-4">Grade Point</th>
                  <th className="py-3 px-4">Descriptor</th>
                  <th className="py-3 px-4">Result Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 tabular-nums">
                {scales.map((g) => (
                  <tr key={g._id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-md font-extrabold ${
                          g.isPass
                            ? 'bg-teal-50 text-teal-800 border border-teal-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {g.grade}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-stone-900">
                      {g.minMarks}% – {g.maxMarks}%
                    </td>
                    <td className="py-3 px-4 font-bold text-stone-800">{Number(g.gradePoint).toFixed(1)}</td>
                    <td className="py-3 px-4 text-stone-600">{g.remark || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          g.isPass ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {g.isPass ? 'Pass' : 'Needs Improvement'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditGrade(g)}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-teal-50 text-teal-700"
                        title="Edit Grade"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGrade(g)}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-rose-50 text-rose-600"
                        title="Delete Grade"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Grade Modal */}
      {gradeModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveGrade}
            className="bg-white rounded-3xl border border-stone-200 shadow-2xl w-full max-w-md p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-base font-display font-extrabold text-stone-900">
                {editingGradeId ? `Edit Grade ${gradeForm.grade}` : 'Add Grade Rule'}
              </h3>
              <button type="button" onClick={() => setGradeModalOpen(false)} className="p-1.5 rounded-lg hover:bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Grade Label *</label>
                <input
                  type="text"
                  required
                  value={gradeForm.grade}
                  onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                  placeholder="e.g. A1"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 uppercase"
                />
              </div>
              <div>
                <label className="font-bold text-stone-700 block mb-1">Grade Point *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="10"
                  required
                  value={gradeForm.gradePoint}
                  onChange={(e) => setGradeForm({ ...gradeForm, gradePoint: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>
              <div>
                <label className="font-bold text-stone-700 block mb-1">Min Marks % *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={gradeForm.minMarks}
                  onChange={(e) => setGradeForm({ ...gradeForm, minMarks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>
              <div>
                <label className="font-bold text-stone-700 block mb-1">Max Marks % *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={gradeForm.maxMarks}
                  onChange={(e) => setGradeForm({ ...gradeForm, maxMarks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>
              <div className="col-span-2">
                <label className="font-bold text-stone-700 block mb-1">Descriptor / Remark</label>
                <input
                  type="text"
                  value={gradeForm.remark}
                  onChange={(e) => setGradeForm({ ...gradeForm, remark: e.target.value })}
                  placeholder="e.g. Outstanding"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 font-semibold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={gradeForm.isPass}
                onChange={(e) => setGradeForm({ ...gradeForm, isPass: e.target.checked })}
                className="rounded accent-teal-700"
              />
              <span>Counts as Passing Grade</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setGradeModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#0F2A26] text-white font-bold flex items-center gap-1.5 disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5 text-teal-300" />
                {saving ? 'Saving...' : 'Save Grade'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
