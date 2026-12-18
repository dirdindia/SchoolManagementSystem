import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  GitBranch,
  PlugZap,
  Plus,
  Sparkles,
  Trash2,
  Workflow,
  X
} from 'lucide-react';
import { useAlertConfirm } from '../context/AlertConfirmContext';
import {
  createApprovalRule,
  deleteApprovalRule,
  deleteIntegrationConfig,
  fetchWorkflowSettings,
  loadWorkflowDefaults,
  saveIntegrationConfig,
  updateApprovalRule,
  updateIntegrationConfig
} from '../services/workflowsApi';

const APPROVAL_CATEGORIES = ['Finance', 'Academic', 'HR & Leave', 'Compliance'];
const INTEGRATION_CATEGORIES = ['Payment', 'Messaging', 'Transport & RFID', 'Gov & Compliance', 'Other'];
const INTEGRATION_STATUSES = ['Not Configured', 'Configured', 'Paused'];

const EMPTY_RULE = {
  triggerName: '',
  category: 'Finance',
  level1Verifier: '',
  level2Approver: 'Principal',
  slaText: '24 Hours',
  escalationTo: 'Super Admin',
  isActive: true
};

const EMPTY_INTEGRATION = {
  providerKey: '',
  name: '',
  category: 'Payment',
  status: 'Not Configured',
  endpointOrId: '',
  quietHoursOrSchedule: '',
  notes: '',
  isEnabled: false
};

export function WorkflowsPage() {
  const { showAlert, confirmAction } = useAlertConfirm();

  const [rules, setRules] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [stats, setStats] = useState({
    totalRules: 0,
    activeRules: 0,
    totalIntegrations: 0,
    enabledIntegrations: 0
  });
  const [loading, setLoading] = useState(true);

  // Rule Modal State
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [ruleForm, setRuleForm] = useState(EMPTY_RULE);
  const [savingRule, setSavingRule] = useState(false);

  // Integration Modal State
  const [intModalOpen, setIntModalOpen] = useState(false);
  const [editingInt, setEditingInt] = useState(null);
  const [intForm, setIntForm] = useState(EMPTY_INTEGRATION);
  const [savingInt, setSavingInt] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetchWorkflowSettings();
      setRules(res.data?.rules || []);
      setIntegrations(res.data?.integrations || []);
      setStats(
        res.stats || { totalRules: 0, activeRules: 0, totalIntegrations: 0, enabledIntegrations: 0 }
      );
    } catch (err) {
      showAlert(err.message || 'Failed to load workflow settings', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function buildRulePayload(src) {
    return {
      triggerName: src.triggerName.trim(),
      category: src.category,
      level1Verifier: src.level1Verifier.trim(),
      level2Approver: src.level2Approver.trim(),
      slaText: src.slaText.trim() || '24 Hours',
      escalationTo: src.escalationTo.trim() || 'Super Admin',
      isActive: Boolean(src.isActive)
    };
  }

  function buildIntPayload(src) {
    return {
      providerKey: src.providerKey.trim().toLowerCase(),
      name: src.name.trim(),
      category: src.category,
      status: src.status,
      endpointOrId: src.endpointOrId.trim(),
      quietHoursOrSchedule: src.quietHoursOrSchedule.trim(),
      notes: src.notes.trim(),
      isEnabled: Boolean(src.isEnabled)
    };
  }

  // Rule handlers
  function openCreateRule() {
    setEditingRule(null);
    setRuleForm(EMPTY_RULE);
    setRuleModalOpen(true);
  }

  function openEditRule(item) {
    setEditingRule(item);
    setRuleForm({
      triggerName: item.triggerName || '',
      category: item.category || 'Finance',
      level1Verifier: item.level1Verifier || '',
      level2Approver: item.level2Approver || '',
      slaText: item.slaText || '24 Hours',
      escalationTo: item.escalationTo || 'Super Admin',
      isActive: item.isActive !== false
    });
    setRuleModalOpen(true);
  }

  async function handleRuleSubmit(e) {
    e.preventDefault();
    if (!ruleForm.triggerName.trim() || !ruleForm.level1Verifier.trim() || !ruleForm.level2Approver.trim()) {
      showAlert('Trigger name, Level 1 verifier, and Level 2 approver are required.', 'warning');
      return;
    }

    setSavingRule(true);
    try {
      const payload = buildRulePayload(ruleForm);
      if (editingRule) {
        await updateApprovalRule(editingRule._id, payload);
        showAlert(`Updated rule "${payload.triggerName}".`, 'success');
      } else {
        await createApprovalRule(payload);
        showAlert(`Added rule "${payload.triggerName}".`, 'success');
      }
      setRuleModalOpen(false);
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to save approval rule', 'error');
    } finally {
      setSavingRule(false);
    }
  }

  async function handleToggleRuleActive(item) {
    try {
      await updateApprovalRule(item._id, buildRulePayload({ ...item, isActive: !item.isActive }));
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to update rule status', 'error');
    }
  }

  async function handleDeleteRule(item) {
    const ok = await confirmAction({
      title: 'Delete Approval Rule',
      message: `Remove approval workflow "${item.triggerName}"?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteApprovalRule(item._id);
      showAlert('Approval rule deleted.', 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to delete approval rule', 'error');
    }
  }

  // Integration handlers
  function openCreateIntegration() {
    setEditingInt(null);
    setIntForm(EMPTY_INTEGRATION);
    setIntModalOpen(true);
  }

  function openEditIntegration(item) {
    setEditingInt(item);
    setIntForm({
      providerKey: item.providerKey || '',
      name: item.name || '',
      category: item.category || 'Payment',
      status: item.status || 'Not Configured',
      endpointOrId: item.endpointOrId || '',
      quietHoursOrSchedule: item.quietHoursOrSchedule || '',
      notes: item.notes || '',
      isEnabled: Boolean(item.isEnabled)
    });
    setIntModalOpen(true);
  }

  async function handleIntSubmit(e) {
    e.preventDefault();
    if (!intForm.providerKey.trim() || !intForm.name.trim()) {
      showAlert('Provider key and display name are required.', 'warning');
      return;
    }

    setSavingInt(true);
    try {
      const payload = buildIntPayload(intForm);
      if (editingInt) {
        await updateIntegrationConfig(editingInt._id, payload);
        showAlert(`Updated integration "${payload.name}".`, 'success');
      } else {
        await saveIntegrationConfig(payload);
        showAlert(`Saved integration "${payload.name}".`, 'success');
      }
      setIntModalOpen(false);
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to save integration', 'error');
    } finally {
      setSavingInt(false);
    }
  }

  async function handleToggleIntegration(item) {
    const nextEnabled = !item.isEnabled;
    const nextStatus = nextEnabled ? 'Configured' : 'Paused';
    try {
      await updateIntegrationConfig(
        item._id,
        buildIntPayload({ ...item, isEnabled: nextEnabled, status: nextStatus })
      );
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to update integration toggle', 'error');
    }
  }

  async function handleDeleteIntegration(item) {
    const ok = await confirmAction({
      title: 'Delete Integration',
      message: `Remove "${item.name}" integration settings?`,
      confirmText: 'Remove',
      cancelText: 'Cancel',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await deleteIntegrationConfig(item._id);
      showAlert('Integration removed.', 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to remove integration', 'error');
    }
  }

  async function handleLoadDefaults() {
    const ok = await confirmAction({
      title: 'Load Standard Approval & Integration Preset?',
      message: 'This adds standard school approval rules (TC, Fee Concession, Back-Date Unlock, Staff Leave) and integration slots (Not Configured) without overwriting existing records.',
      confirmText: 'Load Defaults',
      cancelText: 'Cancel',
      variant: 'primary'
    });
    if (!ok) return;

    try {
      const res = await loadWorkflowDefaults();
      showAlert(res.message || 'Defaults loaded.', 'success');
      await loadData();
    } catch (err) {
      showAlert(err.message || 'Failed to load defaults', 'error');
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bento-card p-6 rounded-[26px] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-stone-900 flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-teal-700" />
            Approval Rules & External Integrations Master
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Define 2-level approval escalation chains (TC, Fee Concession, Back-Date Unlock, Leaves) and gateway configuration slots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-bold hover:bg-stone-50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-teal-700" />
            Load ERP Defaults
          </button>

          <button
            type="button"
            onClick={openCreateRule}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Approval Rule
          </button>

          <button
            type="button"
            onClick={openCreateIntegration}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 cursor-pointer"
          >
            <PlugZap className="w-4 h-4" />
            Add Integration
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Approval Rules</p>
            <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.totalRules}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <Workflow className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Active Rules</p>
            <p className="text-2xl font-display font-extrabold text-teal-700 mt-1">{stats.activeRules}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-700">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Integrations</p>
            <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">{stats.totalIntegrations}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <PlugZap className="w-5 h-5" />
          </div>
        </div>

        <div className="bento-card p-4 rounded-[22px] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Enabled Gateways</p>
            <p className="text-2xl font-display font-extrabold text-emerald-700 mt-1">{stats.enabledIntegrations}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
            <GitBranch className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Section 1: Approval Rules Table */}
      <div className="bento-card p-5 rounded-[26px] space-y-4 overflow-x-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-display font-extrabold text-stone-900">Approval Workflow & SLA Rules</h3>
          <span className="text-[11px] text-stone-500">{rules.length} rule(s)</span>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-stone-500">Loading workflow rules...</div>
        ) : rules.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Workflow className="w-7 h-7 text-stone-300 mx-auto" />
            <p className="text-xs font-bold text-stone-700">No approval rules configured yet</p>
            <p className="text-[11px] text-stone-500">
              Click <span className="font-semibold">Add Approval Rule</span> or{' '}
              <span className="font-semibold">Load ERP Defaults</span>.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead>
              <tr className="bg-stone-50 text-stone-500 uppercase text-[11px] border-y border-stone-200">
                <th className="py-3 px-4">Workflow Trigger</th>
                <th className="py-3 px-4">Level 1 Verifier</th>
                <th className="py-3 px-4">Level 2 Approver</th>
                <th className="py-3 px-4">SLA</th>
                <th className="py-3 px-4">Escalation</th>
                <th className="py-3 px-3 text-center">State</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rules.map((wf) => (
                <tr key={wf._id} className="hover:bg-stone-50/70">
                  <td className="py-3 px-4">
                    <div className="font-bold text-stone-900">{wf.triggerName}</div>
                    <span className="inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                      {wf.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-stone-600">{wf.level1Verifier}</td>
                  <td className="py-3 px-4 font-semibold text-teal-800">{wf.level2Approver}</td>
                  <td className="py-3 px-4 font-bold text-orange-700">{wf.slaText}</td>
                  <td className="py-3 px-4 text-stone-500">{wf.escalationTo}</td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleRuleActive(wf)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        wf.isActive
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : 'bg-stone-100 text-stone-500 border-stone-200'
                      }`}
                    >
                      {wf.isActive ? 'ACTIVE' : 'PAUSED'}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditRule(wf)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                        title="Edit Rule"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(wf)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete Rule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Section 2: External Integrations */}
      <div className="bento-card p-5 rounded-[26px] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-display font-extrabold text-stone-900">
            Payment, Messaging & Hardware Integrations
          </h3>
          <span className="text-[11px] text-stone-500">{integrations.length} configured slot(s)</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-stone-500">Loading integrations...</div>
        ) : integrations.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <PlugZap className="w-7 h-7 text-stone-300 mx-auto" />
            <p className="text-xs font-bold text-stone-700">No integration providers added yet</p>
            <p className="text-[11px] text-stone-500">
              Click <span className="font-semibold">Add Integration</span> to configure Razorpay, DLT SMS/WhatsApp, GPS/RFID, or DigiLocker.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {integrations.map((intg) => (
              <div
                key={intg._id}
                className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      {intg.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        intg.status === 'Configured' && intg.isEnabled
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : intg.status === 'Paused'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-stone-100 text-stone-500 border-stone-200'
                      }`}
                    >
                      {intg.status}
                    </span>
                  </div>

                  <strong className="text-stone-900 text-sm block">{intg.name}</strong>

                  {intg.endpointOrId && (
                    <p className="text-[11px] font-mono text-stone-600 truncate">ID: {intg.endpointOrId}</p>
                  )}
                  {intg.quietHoursOrSchedule && (
                    <p className="text-[11px] text-teal-800 font-semibold">{intg.quietHoursOrSchedule}</p>
                  )}
                  {intg.notes && <p className="text-[11px] text-stone-500">{intg.notes}</p>}
                </div>

                <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleToggleIntegration(intg)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                      intg.isEnabled
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {intg.isEnabled ? 'Enabled' : 'Enable'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditIntegration(intg)}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                      title="Configure"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteIntegration(intg)}
                      className="p-1.5 rounded-lg text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal 1: Add / Edit Approval Rule */}
      {ruleModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-lg shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                {editingRule ? 'Edit Approval Rule' : 'Add Approval Rule'}
              </h3>
              <button
                type="button"
                onClick={() => setRuleModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRuleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Workflow Trigger *</label>
                  <input
                    type="text"
                    required
                    value={ruleForm.triggerName}
                    onChange={(e) => setRuleForm({ ...ruleForm, triggerName: e.target.value })}
                    placeholder="e.g. Fee Concession > Cap"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Category</label>
                  <select
                    value={ruleForm.category}
                    onChange={(e) => setRuleForm({ ...ruleForm, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                  >
                    {APPROVAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Level 1 Verifier *</label>
                <input
                  type="text"
                  required
                  value={ruleForm.level1Verifier}
                  onChange={(e) => setRuleForm({ ...ruleForm, level1Verifier: e.target.value })}
                  placeholder="e.g. Accountant / 4-Dept NOC"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Level 2 Approver *</label>
                  <input
                    type="text"
                    required
                    value={ruleForm.level2Approver}
                    onChange={(e) => setRuleForm({ ...ruleForm, level2Approver: e.target.value })}
                    placeholder="Principal"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">SLA Window</label>
                  <input
                    type="text"
                    value={ruleForm.slaText}
                    onChange={(e) => setRuleForm({ ...ruleForm, slaText: e.target.value })}
                    placeholder="24 Hours"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Escalation To</label>
                  <input
                    type="text"
                    value={ruleForm.escalationTo}
                    onChange={(e) => setRuleForm({ ...ruleForm, escalationTo: e.target.value })}
                    placeholder="Super Admin"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ruleForm.isActive}
                  onChange={(e) => setRuleForm({ ...ruleForm, isActive: e.target.checked })}
                  className="rounded accent-stone-900"
                />
                Rule Active
              </label>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRuleModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRule}
                  className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingRule ? 'Saving...' : editingRule ? 'Update Rule' : 'Save Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add / Edit Integration */}
      {intModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-lg shadow-xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="text-sm font-display font-extrabold text-stone-900">
                {editingInt ? `Configure ${editingInt.name}` : 'Add Integration Provider'}
              </h3>
              <button
                type="button"
                onClick={() => setIntModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleIntSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Provider Key *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingInt)}
                    value={intForm.providerKey}
                    onChange={(e) => setIntForm({ ...intForm, providerKey: e.target.value })}
                    placeholder="e.g. razorpay"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Display Name *</label>
                  <input
                    type="text"
                    required
                    value={intForm.name}
                    onChange={(e) => setIntForm({ ...intForm, name: e.target.value })}
                    placeholder="e.g. Razorpay UPI & Netbanking"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Category</label>
                  <select
                    value={intForm.category}
                    onChange={(e) => setIntForm({ ...intForm, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                  >
                    {INTEGRATION_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Status</label>
                  <select
                    value={intForm.status}
                    onChange={(e) => setIntForm({ ...intForm, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                  >
                    {INTEGRATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">
                    Merchant / Sender / Portal ID
                  </label>
                  <input
                    type="text"
                    value={intForm.endpointOrId}
                    onChange={(e) => setIntForm({ ...intForm, endpointOrId: e.target.value })}
                    placeholder="e.g. rzp_live_xxxx / GURUKL"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">
                    Quiet Hours / Schedule
                  </label>
                  <input
                    type="text"
                    value={intForm.quietHoursOrSchedule}
                    onChange={(e) => setIntForm({ ...intForm, quietHoursOrSchedule: e.target.value })}
                    placeholder="e.g. Quiet Hours 6 PM - 7 AM"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Notes</label>
                <input
                  type="text"
                  value={intForm.notes}
                  onChange={(e) => setIntForm({ ...intForm, notes: e.target.value })}
                  placeholder="Purpose or webhook info..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={intForm.isEnabled}
                  onChange={(e) => setIntForm({ ...intForm, isEnabled: e.target.checked })}
                  className="rounded accent-stone-900"
                />
                Enable Integration
              </label>

              <div className="pt-3 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIntModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingInt}
                  className="px-5 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingInt ? 'Saving...' : 'Save Integration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
