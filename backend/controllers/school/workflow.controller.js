const { ApprovalRule, IntegrationConfig } = require('../../models/school/WorkflowSetting');
const { asyncHandler } = require('../../utils/asyncHandler');

const STANDARD_APPROVAL_RULES = [
  {
    eventKey: 'FEE_CONCESSION',
    triggerName: 'Fee Concession Above Role Cap',
    category: 'Finance',
    thresholdValue: 500,
    level1Verifier: 'Accountant (Fee Desk)',
    level2Approver: 'Principal',
    slaText: '24 Hours',
    escalationTo: 'Super Admin',
    isActive: true
  },
  {
    eventKey: 'TC_ISSUE',
    triggerName: 'Transfer Certificate (TC) Issue',
    category: 'Academic',
    thresholdValue: 0,
    level1Verifier: 'Librarian + Fee + Transport + Lab NOC',
    level2Approver: 'Principal',
    slaText: '48 Hours',
    escalationTo: 'School Admin',
    isActive: true
  },
  {
    eventKey: 'BACKDATE_UNLOCK',
    triggerName: 'Back-Dated Fee / Attendance Unlock',
    category: 'Finance',
    thresholdValue: 0,
    level1Verifier: 'Academic Coordinator',
    level2Approver: 'School Admin / Principal',
    slaText: '12 Hours',
    escalationTo: 'Super Admin',
    isActive: true
  },
  {
    eventKey: 'STAFF_LEAVE',
    triggerName: 'Staff Leave (> 3 Days)',
    category: 'HR & Leave',
    thresholdValue: 3,
    level1Verifier: 'HR Manager',
    level2Approver: 'Principal',
    slaText: '24 Hours',
    escalationTo: 'School Admin',
    isActive: true
  }
];

const STANDARD_INTEGRATIONS = [
  {
    providerKey: 'razorpay',
    name: 'Razorpay UPI & Netbanking',
    category: 'Payment',
    status: 'Not Configured',
    endpointOrId: '',
    quietHoursOrSchedule: 'Instant Webhook',
    notes: 'Online parent fee collection & auto receipt generation.',
    isEnabled: false
  },
  {
    providerKey: 'dlt_sms_whatsapp',
    name: 'DLT SMS & WhatsApp API',
    category: 'Messaging',
    status: 'Not Configured',
    endpointOrId: '',
    quietHoursOrSchedule: 'Quiet Hours 6 PM - 7 AM',
    notes: 'Circulars, OTP, fee reminders & absence alerts.',
    isEnabled: false
  },
  {
    providerKey: 'gps_rfid',
    name: 'Transport GPS & RFID Cards',
    category: 'Transport & RFID',
    status: 'Not Configured',
    endpointOrId: '',
    quietHoursOrSchedule: '10s Ping Interval',
    notes: 'Bus tracking & student gate/library RFID check-ins.',
    isEnabled: false
  },
  {
    providerKey: 'digilocker_apaar',
    name: 'DigiLocker & APAAR / UDISE+',
    category: 'Gov & Compliance',
    status: 'Not Configured',
    endpointOrId: '',
    quietHoursOrSchedule: 'On-Demand Sync',
    notes: 'APAAR ID verification & QR-enabled TC/marksheet sync.',
    isEnabled: false
  }
];

// GET /api/workflows
const getWorkflowSettings = asyncHandler(async (_req, res) => {
  const [rules, integrations] = await Promise.all([
    ApprovalRule.find().sort({ createdAt: 1 }).lean(),
    IntegrationConfig.find().sort({ createdAt: 1 }).lean()
  ]);

  res.status(200).json({
    success: true,
    data: { rules, integrations },
    stats: {
      totalRules: rules.length,
      activeRules: rules.filter((r) => r.isActive).length,
      totalIntegrations: integrations.length,
      enabledIntegrations: integrations.filter((i) => i.isEnabled).length
    }
  });
});

// POST /api/workflows/rules
const createApprovalRule = asyncHandler(async (req, res) => {
  const exists = await ApprovalRule.findOne({ triggerName: req.body.triggerName }).lean();
  if (exists) {
    return res.status(409).json({
      success: false,
      message: `Approval rule "${req.body.triggerName}" already exists.`
    });
  }

  const created = await ApprovalRule.create(req.body);
  res.status(201).json({
    success: true,
    message: `Added approval rule "${created.triggerName}".`,
    data: created
  });
});

// PUT /api/workflows/rules/:id
const updateApprovalRule = asyncHandler(async (req, res) => {
  const updated = await ApprovalRule.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Approval rule not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Updated approval rule "${updated.triggerName}".`,
    data: updated
  });
});

// DELETE /api/workflows/rules/:id
const deleteApprovalRule = asyncHandler(async (req, res) => {
  const deleted = await ApprovalRule.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Approval rule not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Removed approval rule "${deleted.triggerName}".`
  });
});

// POST /api/workflows/integrations
const upsertIntegrationConfig = asyncHandler(async (req, res) => {
  const saved = await IntegrationConfig.findOneAndUpdate(
    { providerKey: req.body.providerKey.toLowerCase() },
    { $set: { ...req.body, providerKey: req.body.providerKey.toLowerCase() } },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(201).json({
    success: true,
    message: `Saved integration "${saved.name}".`,
    data: saved
  });
});

// PUT /api/workflows/integrations/:id
const updateIntegrationConfig = asyncHandler(async (req, res) => {
  const updated = await IntegrationConfig.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Integration config not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Updated integration "${updated.name}".`,
    data: updated
  });
});

// DELETE /api/workflows/integrations/:id
const deleteIntegrationConfig = asyncHandler(async (req, res) => {
  const deleted = await IntegrationConfig.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Integration config not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Removed integration "${deleted.name}".`
  });
});

// POST /api/workflows/load-defaults
const loadWorkflowDefaults = asyncHandler(async (_req, res) => {
  let addedRules = 0;
  for (const r of STANDARD_APPROVAL_RULES) {
    const exists = await ApprovalRule.exists({ triggerName: r.triggerName });
    if (!exists) {
      await ApprovalRule.create(r);
      addedRules += 1;
    }
  }

  let addedIntegrations = 0;
  for (const item of STANDARD_INTEGRATIONS) {
    const exists = await IntegrationConfig.exists({ providerKey: item.providerKey });
    if (!exists) {
      await IntegrationConfig.create(item);
      addedIntegrations += 1;
    }
  }

  res.status(200).json({
    success: true,
    message: `Loaded ${addedRules} approval rules and ${addedIntegrations} integration slots.`
  });
});

function resolveAllowedRolesFromLabel(label = '') {
  const txt = String(label).toLowerCase();
  const roles = new Set(['super_admin']);
  if (txt.includes('school admin') || /\badmin\b/.test(txt)) roles.add('admin');
  if (txt.includes('principal')) roles.add('principal');
  if (txt.includes('hr')) roles.add('hr');
  if (txt.includes('accountant')) roles.add('accountant');
  if (txt.includes('coordinator')) roles.add('coordinator');
  return Array.from(roles);
}

module.exports = {
  getWorkflowSettings,
  createApprovalRule,
  updateApprovalRule,
  deleteApprovalRule,
  upsertIntegrationConfig,
  updateIntegrationConfig,
  deleteIntegrationConfig,
  loadWorkflowDefaults,
  resolveAllowedRolesFromLabel
};
