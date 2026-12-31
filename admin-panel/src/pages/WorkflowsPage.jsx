import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
const WORKFLOW_VERIFIER_OPTIONS = [
  'HR Manager',
  'Accountant (Fee Desk)',
  'Librarian + Fee + Transport + Lab NOC',
  'Academic Coordinator',
  'Reception / Office Desk',
  'Exam Controller',
  'Class Teacher',
  'School Admin'
];
const WORKFLOW_APPROVER_OPTIONS = [
  'Principal',
  'School Admin / Principal',
  'Super Admin',
  'HR Manager',
  'Accountant (Fee Desk)'
];
const WORKFLOW_SLA_OPTIONS = ['12 Hours', '24 Hours', '48 Hours', '72 Hours'];
const WORKFLOW_ESCALATION_OPTIONS = ['Super Admin', 'School Admin', 'Principal', 'HR Manager'];

function withCurrentOption(list, current) {
  if (!current || list.includes(current)) return list;
  return [current, ...list];
}

const WORKFLOW_EVENT_PRESETS = [
  {
    eventKey: 'STAFF_LEAVE',
    label: 'Staff Leave Exceeding Days Threshold (Live Enforced)',
    defaultTriggerName: 'Staff Leave (> 3 Days)',
    defaultCategory: 'HR & Leave',
    defaultL1: 'HR Manager',
    defaultL2: 'Principal',
    defaultThreshold: 3,
    thresholdLabel: 'Minimum Days Threshold (> N Days)'
  },
  {
    eventKey: 'TC_ISSUE',
    label: 'Transfer Certificate (TC) Issuance & Fee NOC (Live Enforced)',
    defaultTriggerName: 'Transfer Certificate (TC) Issue',
    defaultCategory: 'Academic',
    defaultL1: 'Librarian + Fee + Transport + Lab NOC',
    defaultL2: 'Principal',
    defaultThreshold: 0,
    thresholdLabel: ''
  },
  {
    eventKey: 'FEE_CONCESSION',
    label: 'Fee Collection Extra Discount / Waiver Cap (Live Enforced)',
    defaultTriggerName: 'Fee Concession Above Role Cap',
    defaultCategory: 'Finance',
    defaultL1: 'Accountant (Fee Desk)',
    defaultL2: 'Principal',
    defaultThreshold: 500,
    thresholdLabel: 'Max Instant Discount Without Approval (₹)'
  },
  {
    eventKey: 'BACKDATE_UNLOCK',
    label: 'Closed Financial Year / Back-Dated Unlock (Live Enforced)',
    defaultTriggerName: 'Back-Dated Fee / Attendance Unlock',
    defaultCategory: 'Finance',
    defaultL1: 'Academic Coordinator',
    defaultL2: 'School Admin / Principal',
    defaultThreshold: 0,
    thresholdLabel: ''
  },
  {
    eventKey: 'CUSTOM',
    label: 'Custom Governance Rule (SOP Policy Only)',
    defaultTriggerName: '',
    defaultCategory: 'Compliance',
    defaultL1: 'Department Head',
    defaultL2: 'Principal',
    defaultThreshold: 0,
    thresholdLabel: ''
  }
];

const INTEGRATION_CATEGORIES = ['Payment', 'Messaging', 'Transport & RFID', 'Gov & Compliance', 'Other'];
const INTEGRATION_STATUSES = ['Not Configured', 'Configured', 'Paused'];

const EMPTY_RULE = {
  eventKey: 'STAFF_LEAVE',
  triggerName: 'Staff Leave (> 3 Days)',
  category: 'HR & Leave',
  thresholdValue: 3,
  level1Verifier: 'HR Manager',
  level2Approver: 'Principal',
  slaText: '24 Hours',
  escalationTo: 'School Admin',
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
  const [approvalMode, setApprovalMode] = useState('two_step');
  const [showAdvanced, setShowAdvanced] = useState(false);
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
      eventKey: src.eventKey || 'CUSTOM',
      triggerName: src.triggerName.trim(),
      category: src.category,
      thresholdValue: Number(src.thresholdValue || 0),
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
    setApprovalMode('two_step');
    setShowAdvanced(false);
    setRuleModalOpen(true);
  }

  function openEditRule(item) {
    setEditingRule(item);
    const inferredEvent =
      item.eventKey ||
      (/Leave/i.test(item.triggerName)
        ? 'STAFF_LEAVE'
        : /Transfer Certificate|TC/i.test(item.triggerName)
          ? 'TC_ISSUE'
          : /Concession|Discount/i.test(item.triggerName)
            ? 'FEE_CONCESSION'
            : /Back-Dated|Unlock/i.test(item.triggerName)
              ? 'BACKDATE_UNLOCK'
              : 'CUSTOM');
    setRuleForm({
      eventKey: inferredEvent,
      triggerName: item.triggerName || '',
      category: item.category || 'Finance',
      thresholdValue: Number(item.thresholdValue ?? (inferredEvent === 'STAFF_LEAVE' ? 3 : inferredEvent === 'FEE_CONCESSION' ? 500 : 0)),
      level1Verifier: item.level1Verifier || '',
      level2Approver: item.level2Approver || '',
      slaText: item.slaText || '24 Hours',
      escalationTo: item.escalationTo || 'Super Admin',
      isActive: item.isActive !== false
    });
    setApprovalMode(item.level1Verifier?.trim() ? 'two_step' : 'one_step');
    setShowAdvanced(false);
    setRuleModalOpen(true);
  }

  function handleApprovalModeChange(mode) {
    setApprovalMode(mode);
    const preset = WORKFLOW_EVENT_PRESETS.find((p) => p.eventKey === ruleForm.eventKey);
    if (mode === 'one_step') {
      setRuleForm((prev) => ({
        ...prev,
        level1Verifier: '',
        level2Approver: prev.level2Approver || preset?.defaultL2 || 'Principal'
      }));
    } else {
      setRuleForm((prev) => ({
        ...prev,
        level1Verifier: prev.level1Verifier || preset?.defaultL1 || 'HR Manager',
        level2Approver: prev.level2Approver || preset?.defaultL2 || 'Principal'
      }));
    }
  }

  function handleRuleEventChange(nextKey) {
    const preset = WORKFLOW_EVENT_PRESETS.find((p) => p.eventKey === nextKey);
    if (!preset) return;
    setRuleForm((prev) => ({
      ...prev,
      eventKey: nextKey,
      triggerName: nextKey === 'CUSTOM' ? (prev.eventKey === 'CUSTOM' ? prev.triggerName : '') : preset.defaultTriggerName,
      category: preset.defaultCategory,
      thresholdValue: preset.defaultThreshold,
      level1Verifier: approvalMode === 'one_step' ? '' : preset.defaultL1,
      level2Approver: preset.defaultL2
    }));
  }

  async function handleRuleSubmit(e) {
    e.preventDefault();
    if (!ruleForm.triggerName.trim()) {
      showAlert('Rule Title is required.', 'warning');
      return;
    }
    if (!ruleForm.level1Verifier.trim() && !ruleForm.level2Approver.trim()) {
      showAlert('Select at least one of Level 1 Verifier or Level 2 Approver.', 'warning');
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
                <th className="py-3 px-4">Rule &amp; Trigger</th>
                <th className="py-3 px-4">Step 1 Checker</th>
                <th className="py-3 px-4">Final Approver</th>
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
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                        {wf.category}
                      </span>
                      {wf.eventKey && wf.eventKey !== 'CUSTOM' ? (
                        <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                          System Enforced
                          {wf.eventKey === 'STAFF_LEAVE' && Number(wf.thresholdValue) > 0
                            ? ` (>${wf.thresholdValue}d)`
                            : wf.eventKey === 'FEE_CONCESSION' && Number(wf.thresholdValue) > 0
                              ? ` (>₹${wf.thresholdValue})`
                              : ''}
                        </span>
                      ) : (
                        <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800">
                          SOP Policy
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-stone-600">
                    {wf.level1Verifier || <span className="text-stone-400 italic">Skipped (Direct)</span>}
                  </td>
                  <td className="py-3 px-4 font-semibold text-teal-800">
                    {wf.level2Approver || <span className="text-stone-400 italic">1-Step (No L2)</span>}
                  </td>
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
              {/* 1. Workflow Event */}
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  1. Which Action / Event? *
                </label>
                <select
                  value={ruleForm.eventKey}
                  onChange={(e) => handleRuleEventChange(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-stone-200 bg-white font-semibold"
                >
                  {WORKFLOW_EVENT_PRESETS.map((ev) => (
                    <option key={ev.eventKey} value={ev.eventKey}>
                      {ev.label}
                    </option>
                  ))}
                </select>
              </div>

              {ruleForm.eventKey === 'CUSTOM' && (
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">Custom Policy Name *</label>
                  <input
                    type="text"
                    required
                    value={ruleForm.triggerName}
                    onChange={(e) => setRuleForm({ ...ruleForm, triggerName: e.target.value })}
                    placeholder="e.g. Library Book Damage Waiver"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
                  />
                </div>
              )}

              {/* 2. Threshold (Only for events that use numbers) */}
              {WORKFLOW_EVENT_PRESETS.find((p) => p.eventKey === ruleForm.eventKey)?.thresholdLabel && (
                <div>
                  <label className="block text-[11px] font-bold text-teal-800 mb-1">
                    2. {WORKFLOW_EVENT_PRESETS.find((p) => p.eventKey === ruleForm.eventKey)?.thresholdLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={ruleForm.thresholdValue}
                    onChange={(e) => setRuleForm({ ...ruleForm, thresholdValue: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-teal-200 bg-teal-50/40 font-bold"
                  />
                </div>
              )}

              {/* 3. Simple 1-Step vs 2-Step Approval Mode */}
              <div className="space-y-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80">
                <label className="block text-[11px] font-bold text-stone-700">
                  3. Approval Steps
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleApprovalModeChange('one_step')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer text-left ${
                      approvalMode === 'one_step'
                        ? 'bg-white border-teal-600 text-teal-900 shadow-2xs'
                        : 'bg-stone-100 border-transparent text-stone-600'
                    }`}
                  >
                    <div>1-Step Direct</div>
                    <div className="text-[10px] font-normal text-stone-500">Single final approver</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprovalModeChange('two_step')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer text-left ${
                      approvalMode === 'two_step'
                        ? 'bg-white border-teal-600 text-teal-900 shadow-2xs'
                        : 'bg-stone-100 border-transparent text-stone-600'
                    }`}
                  >
                    <div>2-Step Review</div>
                    <div className="text-[10px] font-normal text-stone-500">Checker &rarr; Approver</div>
                  </button>
                </div>

                {approvalMode === 'two_step' && (
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">
                      Step 1 Checker (Verifier)
                    </label>
                    <select
                      value={ruleForm.level1Verifier}
                      onChange={(e) => setRuleForm({ ...ruleForm, level1Verifier: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white font-semibold"
                    >
                      {withCurrentOption(WORKFLOW_VERIFIER_OPTIONS, ruleForm.level1Verifier).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">
                    {approvalMode === 'two_step' ? 'Step 2 Final Approver' : 'Final Approver *'}
                  </label>
                  <select
                    value={ruleForm.level2Approver}
                    onChange={(e) => setRuleForm({ ...ruleForm, level2Approver: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white font-semibold"
                  >
                    {withCurrentOption(WORKFLOW_APPROVER_OPTIONS, ruleForm.level2Approver).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4. Active Switch */}
              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ruleForm.isActive}
                    onChange={(e) => setRuleForm({ ...ruleForm, isActive: e.target.checked })}
                    className="rounded accent-stone-900"
                  />
                  4. Rule Active (Enforce automatically)
                </label>

                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-800 hover:underline cursor-pointer"
                >
                  Advanced Options
                  {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {showAdvanced && (
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 mb-1">Rule Title</label>
                      <input
                        type="text"
                        required
                        value={ruleForm.triggerName}
                        onChange={(e) => setRuleForm({ ...ruleForm, triggerName: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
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
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 mb-1">SLA Window</label>
                      <select
                        value={ruleForm.slaText}
                        onChange={(e) => setRuleForm({ ...ruleForm, slaText: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                      >
                        {withCurrentOption(WORKFLOW_SLA_OPTIONS, ruleForm.slaText).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 mb-1">Escalation To</label>
                      <select
                        value={ruleForm.escalationTo}
                        onChange={(e) => setRuleForm({ ...ruleForm, escalationTo: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                      >
                        {withCurrentOption(WORKFLOW_ESCALATION_OPTIONS, ruleForm.escalationTo).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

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
