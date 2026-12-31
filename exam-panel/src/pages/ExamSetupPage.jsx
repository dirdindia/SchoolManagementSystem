import React, { useEffect, useState } from 'react';
import {
  Plus, Lock, Unlock, Ticket, CheckCircle2, Trash2, Edit3
} from 'lucide-react';
import { useExamPortal } from '../context/ExamPortalContext';
import {
  fetchExamTerms,
  createExamTerm,
  updateExamTerm,
  toggleExamTerm,
  deleteExamTerm
} from '../services/examPortalApi';

const EMPTY_FORM = {
  name: '',
  code: '',
  termType: 'Mid-Term',
  startDate: '',
  endDate: '',
  weightagePct: 100,
  requireFeeClearance: true,
  instructions:
    'Carry your printed Hall Ticket & School ID Card daily. Electronic devices are strictly prohibited in the examination hall.'
};

export function ExamSetupPage() {
  const { selectedYearId, activeYear, loadBootstrap, notify } = useExamPortal();
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadTerms = () => {
    if (!selectedYearId) return;
    setLoading(true);
    fetchExamTerms({ financialYearId: selectedYearId, page: 1, limit: 30 })
      .then((res) => setTerms(res.data || []))
      .catch((err) => notify(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTerms();
  }, [selectedYearId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeYear?.isLocked) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        financialYearId: selectedYearId,
        weightagePct: Number(form.weightagePct || 100)
      };
      const res = editingId
        ? await updateExamTerm(editingId, payload)
        : await createExamTerm(payload);
      notify(res.message);
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadTerms();
      loadBootstrap();
    } catch (err) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (term, patch) => {
    try {
      const res = await toggleExamTerm(term._id, patch);
      notify(res.message);
      loadTerms();
      loadBootstrap();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleDelete = async (term) => {
    if (!window.confirm(`Delete "${term.name}" and all its datesheets & marks?`)) return;
    try {
      const res = await deleteExamTerm(term._id);
      notify(res.message);
      loadTerms();
      loadBootstrap();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleEdit = (term) => {
    setEditingId(term._id);
    setForm({
      name: term.name,
      code: term.code,
      termType: term.termType,
      startDate: term.startDate ? term.startDate.slice(0, 10) : '',
      endDate: term.endDate ? term.endDate.slice(0, 10) : '',
      weightagePct: term.weightagePct || 100,
      requireFeeClearance: Boolean(term.requireFeeClearance),
      instructions: term.instructions || ''
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bento-card p-6 rounded-[26px] space-y-4 text-xs self-start"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-display font-extrabold text-stone-900">
            {editingId ? 'Edit Exam Term' : 'Create Exam Term'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="text-[11px] font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div>
          <label className="font-bold text-stone-700 block mb-1">Exam Name *</label>
          <input
            type="text"
            required
            placeholder="Half-Yearly Examination"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-stone-700 block mb-1">Short Code *</label>
            <input
              type="text"
              required
              placeholder="HY-26"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 uppercase font-mono focus:bg-white focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="font-bold text-stone-700 block mb-1">Category</label>
            <select
              value={form.termType}
              onChange={(e) => setForm({ ...form, termType: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
            >
              <option value="Unit Test">Unit Test</option>
              <option value="Mid-Term">Mid-Term</option>
              <option value="Annual">Annual</option>
              <option value="Pre-Board">Pre-Board</option>
              <option value="Practical">Practical</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-stone-700 block mb-1">Start Date *</label>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="font-bold text-stone-700 block mb-1">End Date *</label>
            <input
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-stone-700 block mb-1">Weightage (%)</label>
          <input
            type="number"
            min="1"
            max="100"
            value={form.weightagePct}
            onChange={(e) => setForm({ ...form, weightagePct: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
          <input
            type="checkbox"
            checked={form.requireFeeClearance}
            onChange={(e) => setForm({ ...form, requireFeeClearance: e.target.checked })}
            className="rounded text-teal-700"
          />
          <span className="font-semibold text-stone-700">
            Require Fee NOC Clearance on Hall Tickets
          </span>
        </label>

        <div>
          <label className="font-bold text-stone-700 block mb-1">Admit Card Instructions</label>
          <textarea
            rows={3}
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white focus:border-teal-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving || activeYear?.isLocked}
          className="w-full py-3 rounded-xl bg-[#0F2A26] hover:opacity-95 text-white font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Saving...' : editingId ? 'Update Exam Term' : 'Create Exam Term'}
        </button>
      </form>

      {/* Term List + Live Portal Controls */}
      <div className="lg:col-span-8 bento-card p-6 rounded-[26px] space-y-4">
        <div>
          <h3 className="text-base font-display font-extrabold text-stone-900">
            Configured Exam Terms ({terms.length})
          </h3>
          <p className="text-xs text-stone-500">
            Toggle Marks Window, Hall Ticket Release, and Official Result Publishing in real time.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-stone-500">Loading exam terms...</div>
        ) : terms.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500">
            No exam terms configured yet. Use the form on the left to add PT-1, Half-Yearly, or Annual Exam.
          </div>
        ) : (
          <div className="space-y-3">
            {terms.map((t) => (
              <div
                key={t._id}
                className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-[#0F2A26] text-white font-mono text-[10px] font-bold">
                        {t.code}
                      </span>
                      <h4 className="text-sm font-display font-extrabold text-stone-900">{t.name}</h4>
                      <span className="text-[11px] font-semibold text-stone-500">
                        &bull; {t.termType} &bull; {t.scheduleCount || 0} papers
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-1">
                      {new Date(t.startDate).toLocaleDateString('en-IN')} to{' '}
                      {new Date(t.endDate).toLocaleDateString('en-IN')} &bull; Weightage {t.weightagePct}%
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(t)}
                      className="p-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 cursor-pointer"
                      title="Edit Term"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t)}
                      className="p-2 rounded-xl bg-white border border-stone-200 hover:bg-rose-50 hover:text-rose-700 text-stone-500 cursor-pointer"
                      title="Delete Term"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Live Switches */}
                <div className="flex flex-wrap gap-2 text-[11px] font-bold pt-2 border-t border-stone-200/70">
                  <button
                    type="button"
                    onClick={() => handleToggle(t, { marksEntryOpen: !t.marksEntryOpen })}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer transition-colors ${
                      t.marksEntryOpen
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white border-stone-300 text-stone-600'
                    }`}
                  >
                    {t.marksEntryOpen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    {t.marksEntryOpen ? 'Teacher Marks Open' : 'Teacher Marks Locked'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggle(t, { admitCardReleased: !t.admitCardReleased })}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer transition-colors ${
                      t.admitCardReleased
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                        : 'bg-white border-stone-300 text-stone-600'
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    {t.admitCardReleased ? 'Admit Cards Live' : 'Release Admit Cards'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggle(t, { isPublished: !t.isPublished })}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer transition-colors ${
                      t.isPublished
                        ? 'bg-[#0F2A26] border-[#0F2A26] text-white'
                        : 'bg-white border-stone-300 text-stone-700 hover:bg-teal-50'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.isPublished ? 'Results Published' : 'Publish Results'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
