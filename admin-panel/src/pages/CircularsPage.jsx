import React, { useEffect, useState } from 'react';
import {
  Megaphone, Send, Pencil, Trash2, Globe, Search, CheckCircle2, X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import {
  fetchCirculars,
  createCircular,
  updateCircular,
  deleteCircular
} from '../services/circularsApi';

const CATEGORIES = ['General', 'Admissions', 'Academic', 'Events', 'Sports', 'Holiday'];
const AUDIENCES = ['All', 'Parents & Students', 'Teachers & Staff', 'Public & Parents'];

const todayLabel = () =>
  new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const emptyForm = () => ({
  title: '',
  description: '',
  category: 'General',
  audience: 'All',
  noticeDate: todayLabel(),
  isUrgent: false,
  showOnWebsite: true,
  status: 'Published'
});

export function CircularsPage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [circulars, setCirculars] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, publicWebsite: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchCirculars({ status: statusFilter, search });
      setCirculars(res.data || []);
      setStats(res.stats || { total: 0, published: 0, publicWebsite: 0 });
    } catch (err) {
      showAlert(err.message || 'Failed to load circulars.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleSubmit = async (e, overrideStatus) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      showAlert('Please enter both Title and Description.', 'warning');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        noticeDate: form.noticeDate.trim() || todayLabel(),
        status: overrideStatus || form.status
      };

      const res = editingId
        ? await updateCircular(editingId, payload)
        : await createCircular(payload);

      showAlert(res.message || 'Saved successfully!', 'success');
      setEditingId(null);
      setForm(emptyForm());
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Could not save circular.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      description: item.description,
      category: item.category,
      audience: item.audience,
      noticeDate: item.noticeDate,
      isUrgent: Boolean(item.isUrgent),
      showOnWebsite: Boolean(item.showOnWebsite),
      status: item.status
    });
  };

  const handleToggleWebsite = async (item) => {
    try {
      const payload = {
        title: item.title,
        description: item.description,
        category: item.category,
        audience: item.audience,
        noticeDate: item.noticeDate,
        isUrgent: Boolean(item.isUrgent),
        showOnWebsite: !item.showOnWebsite,
        status: item.status
      };
      const res = await updateCircular(item._id, payload);
      showAlert(
        res.data?.showOnWebsite
          ? `${item.circularNo} is now live on Landing Page (/notices).`
          : `${item.circularNo} hidden from public website.`,
        'info'
      );
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Update failed.', 'error');
    }
  };

  const handleDelete = async (item) => {
    const ok = await confirmAction({
      title: `Delete ${item.circularNo}?`,
      message: `Remove "${item.title}" permanently from circulars and public notices?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      const res = await deleteCircular(item._id);
      showAlert(res.message, 'success');
      if (editingId === item._id) {
        setEditingId(null);
        setForm(emptyForm());
      }
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Delete failed.', 'error');
    }
  };

  const filteredRows = search.trim()
    ? circulars.filter(
        (c) =>
          c.title.toLowerCase().includes(search.toLowerCase()) ||
          c.circularNo.toLowerCase().includes(search.toLowerCase()) ||
          c.category.toLowerCase().includes(search.toLowerCase())
      )
    : circulars;

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Total Circulars</span>
          <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.total}</p>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Published Notices</span>
          <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.published}</p>
        </div>
        <div className="bento-card p-4 rounded-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Synced on Website (/notices)</span>
          <p className="text-2xl font-display font-extrabold text-orange-600 mt-1">{stats.publicWebsite}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Publish / Edit Circular */}
        <form
          onSubmit={(e) => handleSubmit(e, 'Published')}
          className="lg:col-span-5 bento-card p-6 rounded-[26px] space-y-3.5 h-fit text-xs"
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="text-base font-display font-extrabold text-stone-900 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-teal-700" />
              {editingId ? 'Edit Circular / Notice' : 'Publish New Circular'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm());
                }}
                className="text-stone-400 hover:text-stone-700 flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            )}
          </div>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Notice / Circular Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Winter School Timings (8:30 AM Start)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-700 block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-stone-700 block mb-1">Date Label</label>
              <input
                type="text"
                value={form.noticeDate}
                onChange={(e) => setForm({ ...form, noticeDate: e.target.value })}
                placeholder="17 Dec 2026"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Target Audience</label>
            <select
              value={form.audience}
              onChange={(e) => setForm({ ...form, audience: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50"
            >
              {AUDIENCES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-bold text-stone-700 block mb-1">Circular Message / Details *</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Write full circular details for parents, students, and staff..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 font-semibold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showOnWebsite}
                onChange={(e) => setForm({ ...form, showOnWebsite: e.target.checked })}
                className="rounded accent-teal-700"
              />
              <Globe className="w-3.5 h-3.5 text-teal-700" />
              <span>Show live on Public Website (`/notices` & Home)</span>
            </label>

            <label className="flex items-center gap-2 font-semibold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isUrgent}
                onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })}
                className="rounded accent-rose-600"
              />
              <span className="text-rose-700">Mark as Urgent / Highlighted Notice</span>
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSubmit(e, 'Draft')}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold disabled:opacity-50"
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-[#0F2A26] hover:bg-[#163B36] text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-teal-300" />
              {saving ? 'Saving...' : editingId ? 'Update & Publish' : 'Publish Circular'}
            </button>
          </div>
        </form>

        {/* Right List: Published & Draft Circulars */}
        <div className="lg:col-span-7 bento-card p-6 rounded-[26px] space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <h3 className="text-base font-display font-extrabold text-stone-900">
              Circulars & Notices Register ({filteredRows.length})
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search circular..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 w-44 focus:outline-none focus:border-teal-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
              >
                <option value="All">All Status</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-stone-400 font-semibold">Loading circulars...</div>
          ) : filteredRows.length === 0 ? (
            <div className="py-12 text-center text-stone-400 border border-dashed border-stone-200 rounded-2xl">
              No circulars published yet. Use the form to create your first notice.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRows.map((c) => (
                <div
                  key={c._id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-bold text-stone-600 text-[11px]">{c.circularNo}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-stone-200 text-[10px] font-bold text-stone-700">
                          {c.category}
                        </span>
                        {c.isUrgent && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[10px] font-bold text-rose-700">
                            Urgent
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            c.status === 'Published'
                              ? 'bg-teal-50 text-teal-800 border-teal-200'
                              : c.status === 'Draft'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-stone-200 text-stone-700 border-stone-300'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-stone-900">{c.title}</h4>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleWebsite(c)}
                        title={c.showOnWebsite ? 'Live on Landing Page (click to hide)' : 'Hidden from Website (click to show)'}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border ${
                          c.showOnWebsite
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-white text-stone-500 border-stone-200'
                        }`}
                      >
                        <Globe className="w-3 h-3" />
                        <span>{c.showOnWebsite ? 'Website On' : 'Internal'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(c)}
                        className="p-1.5 rounded-lg bg-white border border-stone-200 text-teal-700 hover:bg-teal-50"
                        title="Edit Notice"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="p-1.5 rounded-lg bg-white border border-stone-200 text-rose-600 hover:bg-rose-50"
                        title="Delete Notice"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-stone-600 leading-relaxed">{c.description}</p>

                  <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 border-t border-stone-200/70">
                    <span>Audience: <strong>{c.audience}</strong></span>
                    <span>Date: <strong>{c.noticeDate}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
