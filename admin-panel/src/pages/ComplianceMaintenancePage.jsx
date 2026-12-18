import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Download,
  Edit3,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import {
  createComplianceDoc,
  deleteComplianceDoc,
  fetchComplianceDocs,
  loadComplianceChecklist,
  updateComplianceDoc
} from '../services/complianceApi';

const CATEGORIES = [
  'Fire & Safety',
  'Board Affiliation',
  'UDISE+ & Gov',
  'Building & Health',
  'Trust & Legal',
  'Other'
];

const STATUSES = ['Valid', 'Permanent', 'Expiring Soon', 'Expired', 'Pending Renewal'];

const EMPTY_FORM = {
  title: '',
  category: 'Fire & Safety',
  certificateNo: '',
  issuingAuthority: '',
  issueDate: '',
  expiryDate: '',
  status: 'Valid',
  documentUrl: '',
  notes: ''
};

function statusBadgeClass(status) {
  if (status === 'Valid' || status === 'Permanent') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (status === 'Expiring Soon' || status === 'Pending Renewal') {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

export function ComplianceMaintenancePage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [docs, setDocs] = useState([]);
  const [stats, setStats] = useState({ total: 0, validCount: 0, attentionCount: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadDocs(customFilters) {
    const active = customFilters || { search, category: categoryFilter, status: statusFilter };
    setLoading(true);
    try {
      const res = await fetchComplianceDocs(active);
      setDocs(res.data || []);
      setStats(res.stats || { total: 0, validCount: 0, attentionCount: 0 });
    } catch (err) {
      showAlert(err.message || 'Failed to load compliance vault', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocs({ search: '', category: '', status: '' });
  }, []);

  function openCreateModal() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      category: item.category || 'Fire & Safety',
      certificateNo: item.certificateNo || '',
      issuingAuthority: item.issuingAuthority || '',
      issueDate: item.issueDate || '',
      expiryDate: item.expiryDate || '',
      status: item.status || 'Valid',
      documentUrl: item.documentUrl || '',
      notes: item.notes || ''
    });
    setModalOpen(true);
  }

  function buildPayload(src) {
    return {
      title: src.title.trim(),
      category: src.category,
      certificateNo: src.certificateNo.trim(),
      issuingAuthority: src.issuingAuthority.trim(),
      issueDate: src.issueDate.trim(),
      expiryDate: src.expiryDate.trim(),
      status: src.status,
      documentUrl: src.documentUrl.trim(),
      notes: src.notes.trim()
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      showAlert('Document / NOC title is required.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload(form);
      if (editingItem) {
        await updateComplianceDoc(editingItem._id, payload);
        showAlert(`Updated "${payload.title}".`, 'success');
      } else {
        await createComplianceDoc(payload);
        showAlert(`Added "${payload.title}" to Vault.`, 'success');
      }
      setModalOpen(false);
      await loadDocs();
    } catch (err) {
      showAlert(err.message || 'Could not save document', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    const ok = await confirmAction({
      title: 'Delete Statutory Document',
      message: `Remove "${item.title}" from Compliance & NOC Vault?`,
      confirmText: 'Remove',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteComplianceDoc(item._id);
      showAlert('Document removed.', 'success');
      await loadDocs();
    } catch (err) {
      showAlert(err.message || 'Failed to delete document', 'error');
    }
  }

  async function handleLoadChecklist() {
    const ok = await confirmAction({
      title: 'Load Standard Statutory NOC Checklist?',
      message: 'This adds standard school compliance placeholders (Board Affiliation, UDISE+/APAAR, Fire NOC, Building Safety, Water & Sanitation, Trust Deed) without overwriting existing records.',
      confirmText: 'Load Checklist',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    try {
      const res = await loadComplianceChecklist();
      showAlert(res.message || 'Checklist loaded.', 'success');
      await loadDocs();
    } catch (err) {
      showAlert(err.message || 'Failed to load checklist', 'error');
    }
  }

  function handleExportCsv() {
    if (docs.length === 0) {
      showAlert('No compliance records available to export.', 'warning');
      return;
    }
    const headers = ['Title', 'Category', 'Certificate No', 'Issuing Authority', 'Issue Date', 'Expiry Date', 'Status', 'Notes'];
    const escapeCell = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = docs.map((d) =>
      [d.title, d.category, d.certificateNo, d.issuingAuthority, d.issueDate, d.expiryDate, d.status, d.notes]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `school-compliance-vault-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showAlert('Compliance register CSV exported.', 'success');
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    loadDocs({ search, category: categoryFilter, status: statusFilter });
  }

  function handleResetFilters() {
    setSearch('');
    setCategoryFilter('');
    setStatusFilter('');
    loadDocs({ search: '', category: '', status: '' });
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bento-card p-6 rounded-[26px] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-stone-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-teal-700" />
            Compliance, UDISE+ & Statutory NOC Vault
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Permanent school-level statutory records — Board Affiliation, UDISE+/APAAR, Fire Safety NOC, Building Safety & Renewal Tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-bold hover:bg-stone-50 cursor-pointer"
          >
            <Download className="w-4 h-4 text-stone-600" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={handleLoadChecklist}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-bold hover:bg-stone-50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-teal-700" />
            Load NOC Checklist
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Document / NOC
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bento-card p-5 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Total Records</p>
            <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <FileCheck2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-5 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Valid / Permanent</p>
            <p className="text-2xl font-display font-extrabold text-emerald-700 mt-1">{stats.validCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-5 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Needs Attention</p>
            <p className="text-2xl font-display font-extrabold text-amber-700 mt-1">{stats.attentionCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <form onSubmit={handleFilterSubmit} className="bento-card p-4 rounded-[22px] flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search certificate name, number, or authority..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-stone-400"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white text-stone-700"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white text-stone-700"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 cursor-pointer"
        >
          Filter
        </button>

        {(search || categoryFilter || statusFilter) && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 cursor-pointer"
          >
            Reset
          </button>
        )}
      </form>

      {/* Vault List */}
      <div className="bento-card p-5 rounded-[26px]">
        {loading ? (
          <div className="py-12 text-center text-xs text-stone-500">Loading compliance documents...</div>
        ) : docs.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <ShieldCheck className="w-8 h-8 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-700">No statutory documents stored yet</p>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Click <span className="font-semibold text-stone-800">Add Document / NOC</span> or{' '}
              <span className="font-semibold text-stone-800">Load NOC Checklist</span> to track CBSE Affiliation, Fire NOC, Building Safety & UDISE+ records.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {docs.map((item) => (
              <div
                key={item._id}
                className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-stone-300 transition"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-600">
                      {item.category}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeClass(item.status)}`}>
                      {item.status}
                    </span>
                    {item.certificateNo && (
                      <span className="text-[11px] font-mono text-stone-600">#{item.certificateNo}</span>
                    )}
                  </div>

                  <p className="text-sm font-extrabold text-stone-900">{item.title}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-stone-500">
                    {item.issuingAuthority && <span>Authority: {item.issuingAuthority}</span>}
                    {item.issueDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Issued: {item.issueDate}
                      </span>
                    )}
                    {item.expiryDate && (
                      <span className="inline-flex items-center gap-1 font-semibold text-stone-700">
                        <Calendar className="w-3 h-3" /> Expiry: {item.expiryDate}
                      </span>
                    )}
                    {item.documentUrl && (
                      <a
                        href={item.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-teal-700 font-semibold hover:underline"
                      >
                        View Scan <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {item.notes && <p className="text-[11px] text-stone-500">{item.notes}</p>}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-semibold hover:bg-stone-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded-xl border border-stone-200 bg-white text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete Document"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                {editingItem ? 'Update Compliance Document' : 'Add Statutory Document / NOC'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Document / Certificate Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Fire Safety NOC"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Certificate / Code No.</label>
                  <input
                    type="text"
                    value={form.certificateNo}
                    onChange={(e) => setForm({ ...form, certificateNo: e.target.value })}
                    placeholder="e.g. CBSE-2130849 / NOC-402"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Issuing Authority</label>
                  <input
                    type="text"
                    value={form.issuingAuthority}
                    onChange={(e) => setForm({ ...form, issuingAuthority: e.target.value })}
                    placeholder="e.g. District Fire Officer"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={form.issueDate}
                    onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Expiry Date (Blank if Permanent)</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Document Scan URL (Optional)</label>
                <input
                  type="url"
                  value={form.documentUrl}
                  onChange={(e) => setForm({ ...form, documentUrl: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Notes</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Inspection remark or renewal reminder..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                />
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
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingItem ? 'Update Document' : 'Save Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
