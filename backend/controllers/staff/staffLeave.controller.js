const { StaffLeave } = require('../../models/staff/StaffLeave');
const { ApprovalRule } = require('../../models/school/WorkflowSetting');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { Notification } = require('../../models/auth/Notification');
const { asyncHandler } = require('../../utils/asyncHandler');

function computeInclusiveDays(fromDate, toDate) {
  const start = new Date(`${String(fromDate).slice(0, 10)}T00:00:00Z`);
  const end = new Date(`${String(toDate).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diff);
}

async function resolveHrLeaveWorkflow(daysCount) {
  const rule = await ApprovalRule.findOne({
    isActive: true,
    $or: [{ eventKey: 'STAFF_LEAVE' }, { category: 'HR & Leave' }]
  })
    .sort({ createdAt: 1 })
    .lean();

  const thresholdDays = rule ? Number(rule.thresholdValue ?? 3) : 3;
  const hasLevel1 = Boolean(rule?.level1Verifier?.trim());
  const finalApprover = rule?.level2Approver?.trim() || rule?.level1Verifier?.trim() || 'Principal / HR';
  const requiresDualApproval = Boolean(rule && hasLevel1 && rule?.level2Approver?.trim() && daysCount > thresholdDays);
  return {
    rule,
    thresholdDays,
    requiresDualApproval,
    workflowRuleName: rule ? rule.triggerName : 'Standard Leave Approval',
    workflowStage: requiresDualApproval
      ? `Level 1 Pending (${rule.level1Verifier})`
      : `Awaiting ${finalApprover} Review`,
    level1Verifier: rule?.level1Verifier?.trim() || '',
    level2Approver: finalApprover,
    slaText: rule?.slaText || '24 Hours',
    escalationTo: rule?.escalationTo || 'School Admin'
  };
}

// ADMIN / HR / PRINCIPAL: GET /api/staff-leaves?financialYearId=&status=&search=&page=1&limit=10
const listAllStaffLeaves = asyncHandler(async (req, res) => {
  const years = await FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean();
  const requestedFy = req.query.financialYearId;
  const currentYear =
    (requestedFy && years.find((y) => String(y._id) === String(requestedFy))) ||
    years.find((y) => y.isActive) ||
    years[0] ||
    null;

  const activeWorkflowRule = await ApprovalRule.findOne({
    isActive: true,
    $or: [{ eventKey: 'STAFF_LEAVE' }, { category: 'HR & Leave' }]
  })
    .sort({ createdAt: 1 })
    .lean();

  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      stats: { pending: 0, level1Verified: 0, approved: 0, rejected: 0 },
      activeWorkflowRule: activeWorkflowRule || null,
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const baseFilter = { financialYearId: currentYear._id };
  const filter = { ...baseFilter };

  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  if (req.query.search && req.query.search.trim()) {
    const q = req.query.search.trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ staffName: regex }, { empCode: regex }, { leaveType: regex }, { reason: regex }];
  }

  const [rows, total, pending, level1Verified, approved, rejected] = await Promise.all([
    StaffLeave.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    StaffLeave.countDocuments(filter),
    StaffLeave.countDocuments({ ...baseFilter, status: 'Pending' }),
    StaffLeave.countDocuments({ ...baseFilter, status: 'Level 1 Verified' }),
    StaffLeave.countDocuments({ ...baseFilter, status: 'Approved' }),
    StaffLeave.countDocuments({ ...baseFilter, status: 'Rejected' })
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    stats: { pending, level1Verified, approved, rejected },
    activeWorkflowRule: activeWorkflowRule || null,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// ADMIN / HR / PRINCIPAL: PATCH /api/staff-leaves/:id/review
const reviewStaffLeave = asyncHandler(async (req, res) => {
  const { status, remarks = '', forceBypassLevel1 = false } = req.body;
  const leave = await StaffLeave.findById(req.params.id);
  if (!leave) {
    return res.status(404).json({ success: false, message: 'Staff leave request not found.' });
  }

  const fy = await FinancialYear.findById(leave.financialYearId).lean();
  if (fy?.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Leave review is disabled.`
    });
  }

  if (leave.status === 'Approved' || leave.status === 'Rejected') {
    return res.status(400).json({
      success: false,
      message: `Leave request is already finalized as ${leave.status}.`
    });
  }

  if (leave.requiresDualApproval && status === 'Approved' && leave.status === 'Pending' && !forceBypassLevel1) {
    return res.status(400).json({
      success: false,
      message: `${leave.workflowRuleName} requires ${leave.level1Verifier} verification before ${leave.level2Approver} final approval (or confirm Admin override).`
    });
  }

  const reviewerName = req.user.name || req.user.role || 'Admin';

  if (status === 'Level 1 Verified') {
    leave.status = 'Level 1 Verified';
    leave.level1VerifiedByName = reviewerName;
    leave.level1VerifiedAt = new Date();
    leave.level1Remarks = remarks.trim() || `Verified by ${reviewerName}`;
    leave.workflowStage = `Level 2 Pending (${leave.level2Approver || 'Principal'})`;
    await leave.save();

    await Notification.create({
      title: `L1 Verified Leave: ${leave.staffName}`,
      message: `${leave.staffName} (${leave.daysCount || 1}d ${leave.leaveType}) verified at Level 1 by ${reviewerName}. Ready for ${leave.level2Approver || 'Principal'} approval.`,
      type: 'approval',
      targetRoles: ['super_admin', 'admin', 'principal'],
      link: '/approvals',
      refId: `staff-leave-l1-${leave._id}`
    });

    return res.status(200).json({
      success: true,
      message: `Level 1 verification saved. Forwarded to ${leave.level2Approver || 'Principal'}.`,
      data: leave.toObject()
    });
  }

  leave.status = status;
  leave.reviewedByName = reviewerName;
  leave.reviewedAt = new Date();
  leave.remarks =
    remarks.trim() ||
    (status === 'Approved'
      ? forceBypassLevel1 && leave.requiresDualApproval && !leave.level1VerifiedByName
        ? `Approved with direct ${reviewerName} override`
        : `Approved by ${reviewerName}`
      : `Declined by ${reviewerName}`);
  leave.workflowStage =
    status === 'Approved' ? `Final Approved by ${reviewerName}` : `Rejected by ${reviewerName}`;
  await leave.save();

  await Notification.create({
    title: `Leave Request ${status}`,
    message: `Your ${leave.leaveType} leave (${leave.fromDate} to ${leave.toDate}) was ${status.toLowerCase()} by ${reviewerName}.${leave.remarks ? ` Note: ${leave.remarks}` : ''}`,
    type: 'leave',
    targetRoles: [leave.role || 'teacher'],
    targetUserId: leave.userId,
    link: '/my-leaves',
    refId: `staff-leave-decision-${leave._id}`
  });

  res.status(200).json({
    success: true,
    message: `Leave request ${status.toLowerCase()} for ${leave.staffName}.`,
    data: leave.toObject()
  });
});

module.exports = {
  computeInclusiveDays,
  resolveHrLeaveWorkflow,
  listAllStaffLeaves,
  reviewStaffLeave
};
