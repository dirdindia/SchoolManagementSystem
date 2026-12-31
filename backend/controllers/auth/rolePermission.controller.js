const { RolePermission } = require('../../models/auth/RolePermission');
const { asyncHandler } = require('../../utils/asyncHandler');

const STANDARD_ROLE_PRESETS = [
  { roleKey: 'super_admin', roleLabel: 'Super Admin', scope: 'All Modules & System Lock', view: true, create: true, edit: true, approve: true, exportData: true, maxWaiver: 'Unlimited', backDateDays: 'Unlimited', piiMasked: false, notes: 'Master system owner; full access cannot be revoked.' },
  { roleKey: 'admin', roleLabel: 'School Admin', scope: 'School Operations & Masters', view: true, create: true, edit: true, approve: true, exportData: true, maxWaiver: '₹25,000', backDateDays: '15 Days', piiMasked: false, notes: 'Day-to-day school operations lead.' },
  { roleKey: 'principal', roleLabel: 'Principal', scope: 'Academics, TC & Escalations', view: true, create: true, edit: true, approve: true, exportData: true, maxWaiver: 'Unlimited', backDateDays: '30 Days', piiMasked: false, notes: 'Final academic & concession approval authority.' },
  { roleKey: 'coordinator', roleLabel: 'Academic Coordinator', scope: 'Classes, Timetable & Syllabus', view: true, create: true, edit: true, approve: true, exportData: false, maxWaiver: '₹0 (Disabled)', backDateDays: '3 Days', piiMasked: true, notes: 'Manages class allocation & academic checks.' },
  { roleKey: 'teacher', roleLabel: 'Teacher', scope: 'Assigned Classes & Marks', view: true, create: true, edit: true, approve: false, exportData: false, maxWaiver: '₹0 (Disabled)', backDateDays: '2 Days', piiMasked: true, notes: 'Cannot view parent financial concessions.' },
  { roleKey: 'accountant', roleLabel: 'Accountant', scope: 'Fee Collection & Payroll', view: true, create: true, edit: true, approve: false, exportData: true, maxWaiver: '₹2,500', backDateDays: '7 Days', piiMasked: false, notes: 'Handles billing, receipts & salary disbursements.' },
  { roleKey: 'hr', roleLabel: 'HR Manager', scope: 'Hiring, Staff & Leaves', view: true, create: true, edit: true, approve: true, exportData: true, maxWaiver: '₹0 (Disabled)', backDateDays: '7 Days', piiMasked: false, notes: 'Manages staff onboarding & compliance.' },
  { roleKey: 'reception', roleLabel: 'Reception / Front Desk', scope: 'Enquiries, Gate & Walk-ins', view: true, create: true, edit: false, approve: false, exportData: false, maxWaiver: '₹0 (Disabled)', backDateDays: '0 Days (Locked)', piiMasked: true, notes: 'Front office admission enquiry & visitor log.' },
  { roleKey: 'exam_controller', roleLabel: 'Exam Controller', scope: 'Exams, Grading & Results', view: true, create: true, edit: true, approve: true, exportData: true, maxWaiver: '₹0 (Disabled)', backDateDays: '7 Days', piiMasked: true, notes: 'Controls mark entry lock & report card publishing.' },
  { roleKey: 'librarian', roleLabel: 'Librarian', scope: 'Library Catalog & Issue/Return', view: true, create: true, edit: true, approve: false, exportData: false, maxWaiver: '₹500 (Fine)', backDateDays: '3 Days', piiMasked: true, notes: 'Book circulation & library fine rules.' },
  { roleKey: 'transport', roleLabel: 'Transport Manager', scope: 'Routes, Fleet & GPS', view: true, create: true, edit: true, approve: false, exportData: false, maxWaiver: '₹0 (Disabled)', backDateDays: '3 Days', piiMasked: true, notes: 'Bus routes, driver roster & trip logs.' },
  { roleKey: 'hostel', roleLabel: 'Hostel Warden', scope: 'Hostel Rooms & Mess', view: true, create: true, edit: true, approve: false, exportData: false, maxWaiver: '₹0 (Disabled)', backDateDays: '2 Days', piiMasked: true, notes: 'Boarding allocation & attendance.' },
  { roleKey: 'inventory', roleLabel: 'Inventory / Store', scope: 'Stock, Vendors & Assets', view: true, create: true, edit: true, approve: false, exportData: true, maxWaiver: '₹0 (Disabled)', backDateDays: '3 Days', piiMasked: true, notes: 'Purchase requests & uniform/stationery stock.' },
  { roleKey: 'health', roleLabel: 'Health & Counsellor', scope: 'Infirmary & Wellness', view: true, create: true, edit: true, approve: false, exportData: false, maxWaiver: '₹0 (Disabled)', backDateDays: '2 Days', piiMasked: true, notes: 'Medical logs & sealed wellness notes.' }
];

// GET /api/roles
const listRolePermissions = asyncHandler(async (_req, res) => {
  const roles = await RolePermission.find().sort({ createdAt: 1 }).lean();

  const approversCount = roles.filter((r) => r.approve).length;
  const exportEnabledCount = roles.filter((r) => r.exportData).length;
  const piiMaskedCount = roles.filter((r) => r.piiMasked).length;

  res.status(200).json({
    success: true,
    data: roles,
    stats: {
      total: roles.length,
      approversCount,
      exportEnabledCount,
      piiMaskedCount
    }
  });
});

// POST /api/roles
const upsertRolePermission = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (payload.roleKey === 'super_admin') {
    payload.view = true;
    payload.create = true;
    payload.edit = true;
    payload.approve = true;
  }

  const saved = await RolePermission.findOneAndUpdate(
    { roleKey: payload.roleKey },
    { $set: payload },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(201).json({
    success: true,
    message: `Saved RBAC policy for ${saved.roleLabel}.`,
    data: saved
  });
});

// PUT /api/roles/:id
const updateRolePermission = asyncHandler(async (req, res) => {
  const existing = await RolePermission.findById(req.params.id).lean();
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Role policy not found.' });
  }

  const payload = { ...req.body };
  if (existing.roleKey === 'super_admin') {
    if (!payload.view || !payload.create || !payload.edit || !payload.approve) {
      return res.status(400).json({
        success: false,
        message: 'Super Admin core access (View, Create, Edit, Approve) cannot be revoked.'
      });
    }
  }

  const updated = await RolePermission.findByIdAndUpdate(
    req.params.id,
    { $set: payload },
    { new: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Updated RBAC policy for ${updated.roleLabel}.`,
    data: updated
  });
});

// DELETE /api/roles/:id
const deleteRolePermission = asyncHandler(async (req, res) => {
  const existing = await RolePermission.findById(req.params.id).lean();
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Role policy not found.' });
  }

  if (existing.roleKey === 'super_admin') {
    return res.status(400).json({
      success: false,
      message: 'Super Admin policy cannot be deleted.'
    });
  }

  await RolePermission.findByIdAndDelete(req.params.id);
  res.status(200).json({
    success: true,
    message: `Removed RBAC policy for ${existing.roleLabel}.`
  });
});

// POST /api/roles/load-defaults
const loadStandardRolesPreset = asyncHandler(async (_req, res) => {
  let added = 0;
  for (const preset of STANDARD_ROLE_PRESETS) {
    const exists = await RolePermission.exists({ roleKey: preset.roleKey });
    if (!exists) {
      await RolePermission.create(preset);
      added += 1;
    }
  }

  res.status(200).json({
    success: true,
    message: `Loaded ${added} standard school panel role policies.`
  });
});

module.exports = {
  listRolePermissions,
  upsertRolePermission,
  updateRolePermission,
  deleteRolePermission,
  loadStandardRolesPreset
};
