import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  FileDown,
  KeyRound,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import {
  deleteRolePermission,
  fetchRolePermissions,
  loadStandardRolesPreset,
  saveRolePermission,
  updateRolePermission
} from '../services/rolesApi';

const SYSTEM_ROLES = [
  { roleKey: 'super_admin', defaultLabel: 'Super Admin' },
  { roleKey: 'admin', defaultLabel: 'School Admin' },
  { roleKey: 'principal', defaultLabel: 'Principal' },
  { roleKey: 'coordinator', defaultLabel: 'Academic Coordinator' },
  { roleKey: 'teacher', defaultLabel: 'Teacher' },
  { roleKey: 'accountant', defaultLabel: 'Accountant' },
  { roleKey: 'hr', defaultLabel: 'HR Manager' },
  { roleKey: 'reception', defaultLabel: 'Reception / Front Desk' },
  { roleKey: 'exam_controller', defaultLabel: 'Exam Controller' },
  { roleKey: 'librarian', defaultLabel: 'Librarian' },
  { roleKey: 'transport', defaultLabel: 'Transport Manager' },
  { roleKey: 'hostel', defaultLabel: 'Hostel Warden' },
  { roleKey: 'inventory', defaultLabel: 'Inventory / Store' },
  { roleKey: 'health', defaultLabel: 'Health & Counsellor' }
];

const EMPTY_FORM = {
  roleKey: 'teacher',
  roleLabel: 'Teacher',
  scope: 'Assigned Classes & Marks',
  view: true,
  create: true,
  edit: false,
  approve: false,
  exportData: false,
  maxWaiver: '₹0 (Disabled)',
  backDateDays: '2 Days',
  piiMasked: true,
  notes: ''
};

export function RolesPermissionsPage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [roles, setRoles] = useState([]);
  const [stats, setStats] = useState({ total: 0, approversCount: 0, exportEnabledCount: 0, piiMaskedCount: 0 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadRoles() {
    setLoading(true);
    try {
      const res = await fetchRolePermissions();
      setRoles(res.data || []);
      setStats(res.stats || { total: 0, approversCount: 0, exportEnabledCount: 0, piiMaskedCount: 0 });
    } catch (err) {
      showAlert(err.message || 'Failed to load RBAC matrix', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoles();
  }, []);

  function buildPayload(src) {
    return {
      roleKey: src.roleKey,
      roleLabel: src.roleLabel.trim(),
      scope: src.scope.trim() || 'Department Only',
      view: Boolean(src.view),
      create: Boolean(src.create),
      edit: Boolean(src.edit),
      approve: Boolean(src.approve),
      exportData: Boolean(src.exportData),
      maxWaiver: src.maxWaiver.trim() || '₹0 (Disabled)',
      backDateDays: src.backDateDays.trim() || '0 Days (Locked)',
      piiMasked: Boolean(src.piiMasked),
      notes: src.notes.trim()
    };
  }

  function openCreateModal() {
    const used = new Set(roles.map((r) => r.roleKey));
    const nextRole = SYSTEM_ROLES.find((r) => !used.has(r.roleKey)) || SYSTEM_ROLES[0];
    setEditingItem(null);
    setForm({
      ...EMPTY_FORM,
      roleKey: nextRole.roleKey,
      roleLabel: nextRole.defaultLabel
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      roleKey: item.roleKey,
      roleLabel: item.roleLabel || '',
      scope: item.scope || '',
      view: Boolean(item.view),
      create: Boolean(item.create),
      edit: Boolean(item.edit),
      approve: Boolean(item.approve),
      exportData: Boolean(item.exportData),
      maxWaiver: item.maxWaiver || '₹0 (Disabled)',
      backDateDays: item.backDateDays || '0 Days (Locked)',
      piiMasked: item.piiMasked !== false,
      notes: item.notes || ''
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.roleLabel.trim()) {
      showAlert('Role Display Name is required.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload(form);
      if (editingItem) {
        await updateRolePermission(editingItem._id, payload);
        showAlert(`Updated RBAC policy for ${payload.roleLabel}.`, 'success');
      } else {
        await saveRolePermission(payload);
        showAlert(`Saved RBAC policy for ${payload.roleLabel}.`, 'success');
      }
      setModalOpen(false);
      await loadRoles();
    } catch (err) {
      showAlert(err.message || 'Could not save role policy', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleCap(item, field) {
    if (item.roleKey === 'super_admin' && field !== 'exportData') {
      showAlert('Super Admin core access (View, Create, Edit, Approve) must remain active.', 'warning');
      return;
    }

    const ok = await confirmAction({
      title: 'Update Role Permission',
      message: `${item[field] ? 'Revoke' : 'Grant'} "${field.toUpperCase()}" access for "${item.roleLabel}"?`,
      confirmText: 'Apply Permission',
      cancelText: 'Cancel',
      variant: 'warning'
    });
    if (!ok) return;

    try {
      const payload = buildPayload({
        ...item,
        [field]: !item[field]
      });
      await updateRolePermission(item._id, payload);
      showAlert(`Updated "${field}" for ${item.roleLabel}.`, 'success');
      await loadRoles();
    } catch (err) {
      showAlert(err.message || 'Failed to update permission', 'error');
    }
  }

  async function handleDelete(item) {
    if (item.roleKey === 'super_admin') {
      showAlert('Super Admin policy cannot be deleted.', 'warning');
      return;
    }

    const ok = await confirmAction({
      title: 'Delete Role Policy',
      message: `Remove RBAC permission policy for "${item.roleLabel}"?`,
      confirmText: 'Delete Policy',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteRolePermission(item._id);
      showAlert(`Removed RBAC policy for ${item.roleLabel}.`, 'success');
      await loadRoles();
    } catch (err) {
      showAlert(err.message || 'Failed to delete role policy', 'error');
    }
  }

  async function handleLoadDefaults() {
    const ok = await confirmAction({
      title: 'Load 14 Standard Panel Roles?',
      message: 'This will add default permission policies for any unconfigured school panel roles without overwriting your existing edits.',
      confirmText: 'Load Preset',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    try {
      const res = await loadStandardRolesPreset();
      showAlert(res.message || 'Standard role policies loaded.', 'success');
      await loadRoles();
    } catch (err) {
      showAlert(err.message || 'Failed to load preset', 'error');
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bento-card p-6 rounded-[26px] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-stone-900 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-teal-700" />
            Role-Based Access Control (RBAC) Permission Matrix
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Configure View, Create, Edit, Approve, Export rights, concession limits & PII masking for every school panel role.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleLoadDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-bold hover:bg-stone-50 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-teal-700" />
            Load 14-Role Preset
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Role Policy
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Configured Roles</p>
            <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Approval Roles</p>
            <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.approversCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-700">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Export Enabled</p>
            <p className="text-2xl font-display font-extrabold text-amber-700 mt-1">{stats.exportEnabledCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
            <FileDown className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">PII Masked</p>
            <p className="text-2xl font-display font-extrabold text-stone-800 mt-1">{stats.piiMaskedCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <Lock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="bento-card p-5 rounded-[26px] overflow-x-auto">
        {loading ? (
          <div className="py-12 text-center text-xs text-stone-500">Loading RBAC permission policies...</div>
        ) : roles.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <KeyRound className="w-8 h-8 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-700">No RBAC policies configured yet</p>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Click <span className="font-semibold text-stone-800">Add Role Policy</span> to set permissions manually, or click{' '}
              <span className="font-semibold text-stone-800">Load 14-Role Preset</span> to populate standard school role rules.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs min-w-[820px]">
            <thead>
              <tr className="bg-stone-50 text-stone-500 uppercase text-[11px] border-y border-stone-200">
                <th className="py-3 px-4">Role & Data Scope</th>
                <th className="py-3 px-2.5 text-center">View</th>
                <th className="py-3 px-2.5 text-center">Create</th>
                <th className="py-3 px-2.5 text-center">Edit</th>
                <th className="py-3 px-2.5 text-center">Approve</th>
                <th className="py-3 px-2.5 text-center">Export</th>
                <th className="py-3 px-4">Concession Cap</th>
                <th className="py-3 px-4">Back-Date Limit</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {roles.map((r) => (
                <tr key={r._id} className="hover:bg-stone-50/70">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900">{r.roleLabel}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-stone-100 text-stone-500">
                        {r.roleKey}
                      </span>
                      {r.piiMasked && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          PII Masked
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">{r.scope}</div>
                  </td>

                  {['view', 'create', 'edit', 'approve', 'exportData'].map((field) => (
                    <td key={field} className="py-3.5 px-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleCap(r, field)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                          r[field]
                            ? 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100'
                            : 'bg-stone-100 text-stone-400 border-stone-200 hover:bg-stone-200'
                        }`}
                      >
                        {r[field] ? 'ON' : 'OFF'}
                      </button>
                    </td>
                  ))}

                  <td className="py-3.5 px-4 font-semibold text-orange-700">{r.maxWaiver}</td>
                  <td className="py-3.5 px-4 font-semibold text-stone-700">{r.backDateDays}</td>

                  <td className="py-3.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(r)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                        title="Edit Role Policy"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {r.roleKey !== 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => handleDelete(r)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete Role Policy"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Policy Note */}
      <div className="bento-card p-5 rounded-[24px] flex items-start gap-3 text-xs text-stone-600">
        <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
        <div>
          <strong className="text-stone-900 block mb-0.5">Child Privacy & Role Masking Policy</strong>
          Teachers aur non-finance roles ko parent financial concessions ya salary details hidden rehti hain; Health/Counsellor ke sealed cases sirf designated committee aur counsellor ke liye visible hote hain.
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-xl shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                {editingItem ? `Edit RBAC Policy — ${editingItem.roleLabel}` : 'Add / Configure Role Policy'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">System Panel Role *</label>
                  <select
                    value={form.roleKey}
                    disabled={Boolean(editingItem)}
                    onChange={(e) => {
                      const chosen = SYSTEM_ROLES.find((r) => r.roleKey === e.target.value);
                      setForm({
                        ...form,
                        roleKey: e.target.value,
                        roleLabel: chosen ? chosen.defaultLabel : form.roleLabel
                      });
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white disabled:bg-stone-50"
                  >
                    {SYSTEM_ROLES.map((r) => (
                      <option key={r.roleKey} value={r.roleKey}>
                        {r.defaultLabel} ({r.roleKey})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Display Name *</label>
                  <input
                    type="text"
                    required
                    value={form.roleLabel}
                    onChange={(e) => setForm({ ...form, roleLabel: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Module & Data Scope</label>
                <input
                  type="text"
                  value={form.scope}
                  onChange={(e) => setForm({ ...form, scope: e.target.value })}
                  placeholder="e.g. Fee Collection & Payroll"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Max Concession / Waiver Cap</label>
                  <input
                    type="text"
                    value={form.maxWaiver}
                    onChange={(e) => setForm({ ...form, maxWaiver: e.target.value })}
                    placeholder="e.g. ₹25,000 or Unlimited"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Back-Date Entry Limit</label>
                  <input
                    type="text"
                    value={form.backDateDays}
                    onChange={(e) => setForm({ ...form, backDateDays: e.target.value })}
                    placeholder="e.g. 7 Days or 0 Days (Locked)"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-2">Permissions</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  {[
                    { key: 'view', label: 'View' },
                    { key: 'create', label: 'Create' },
                    { key: 'edit', label: 'Edit' },
                    { key: 'approve', label: 'Approve' },
                    { key: 'exportData', label: 'Export Data' },
                    { key: 'piiMasked', label: 'Mask Student PII' }
                  ].map((cap) => (
                    <label
                      key={cap.key}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-stone-200 cursor-pointer hover:bg-stone-50"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(form[cap.key])}
                        onChange={(e) => setForm({ ...form, [cap.key]: e.target.checked })}
                        className="rounded accent-stone-900"
                      />
                      <span className="font-semibold text-stone-700">{cap.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Policy Notes (Optional)</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional restriction or audit rule..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingItem ? 'Update Policy' : 'Save Role Policy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
