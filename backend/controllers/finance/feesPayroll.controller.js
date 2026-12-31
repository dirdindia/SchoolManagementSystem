const { FeeReceipt } = require('../../models/finance/FeeReceipt');
const { SalaryPayout } = require('../../models/finance/SalaryPayout');
const { FeeSetupConfig, ClassFeeSlab } = require('../../models/finance/FeeStructure');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { Student } = require('../../models/students/Student');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { ApprovalRule } = require('../../models/school/WorkflowSetting');
const { resolveAllowedRolesFromLabel } = require('../school/workflow.controller');
const { Notification } = require('../../models/auth/Notification');
const { asyncHandler } = require('../../utils/asyncHandler');

function getPeriodsForCycle(billingCycle = 'Quarterly') {
  if (billingCycle === 'Monthly') {
    return ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  }
  if (billingCycle === 'Half-Yearly') {
    return ['H1 (Apr-Sep)', 'H2 (Oct-Mar)'];
  }
  if (billingCycle === 'Annual') {
    return ['Annual (Apr-Mar)'];
  }
  return ['Q1 (Apr-Jun)', 'Q2 (Jul-Sep)', 'Q3 (Oct-Dec)', 'Q4 (Jan-Mar)'];
}

function parseSalaryAmount(raw) {
  if (typeof raw === 'number' && !Number.isNaN(raw)) return raw;
  const cleaned = String(raw || '').replace(/[^\d.]/g, '');
  return Number(cleaned) || 0;
}

async function generateReceiptNo(fyLabel = '') {
  const yearMatch = /^\d{2}(\d{2})/.exec(String(fyLabel).trim());
  const yr = yearMatch ? yearMatch[1] : String(new Date().getFullYear()).slice(-2);
  const count = await FeeReceipt.countDocuments();
  let seq = 1001 + count;
  let candidate = `RCP-${yr}-${seq}`;
  while (await FeeReceipt.exists({ receiptNo: candidate })) {
    seq += 1;
    candidate = `RCP-${yr}-${seq}`;
  }
  return candidate;
}

function computeStudentFeeSummary(enrollment, student, config, slab, studentReceipts = []) {
  const billingCycle = config?.billingCycle || 'Quarterly';
  const periods = getPeriodsForCycle(billingCycle);
  const classAnnual = slab ? Number(slab.totalAnnual || 0) : 0;

  let transportAnnual = 0;
  if (student?.transportMode && student.transportMode !== 'Self Drop') {
    const slabs = config?.transportSlabs || [];
    const matched =
      slabs.find(
        (ts) => ts.type === student.transportMode && ts.name === student.transportSlabName
      ) || slabs.find((ts) => ts.type === student.transportMode);
    transportAnnual = Number(matched?.annualFee || 0);
  }

  let concessionAnnual = 0;
  const catLower = String(student?.category || '').trim().toLowerCase();
  if (catLower) {
    const matchedRule = (config?.concessions || []).find(
      (c) => String(c.name || '').trim().toLowerCase() === catLower
    );
    if (matchedRule) {
      concessionAnnual =
        matchedRule.discountType === 'Percent'
          ? Math.round((classAnnual * Number(matchedRule.value || 0)) / 100)
          : Math.min(classAnnual + transportAnnual, Number(matchedRule.value || 0));
    }
  }

  const netAnnual = Math.max(0, classAnnual + transportAnnual - concessionAnnual);
  const installmentAmount = periods.length > 0 ? Math.round(netAnnual / periods.length) : netAnnual;

  const paidSet = new Set();
  let basePaidSum = 0;
  let netPaidSum = 0;
  for (const r of studentReceipts) {
    for (const p of r.periodLabels || []) paidSet.add(p);
    basePaidSum += Number(r.baseAmount || 0);
    netPaidSum += Number(r.netPaid || 0);
  }

  const paidPeriods = periods.filter((p) => paidSet.has(p));
  const pendingPeriods = periods.filter((p) => !paidSet.has(p));
  const balanceDue = pendingPeriods.length === 0 ? 0 : Math.max(0, netAnnual - basePaidSum);

  let derivedStatus = 'Pending';
  if (paidPeriods.length >= periods.length && periods.length > 0) {
    derivedStatus = 'Paid';
  } else if (paidPeriods.length > 0) {
    derivedStatus = 'Partial';
  }

  return {
    billingCycle,
    periods,
    classAnnual,
    transportAnnual,
    concessionAnnual,
    netAnnual,
    installmentAmount,
    paidPeriods,
    pendingPeriods,
    nextDuePeriod: pendingPeriods[0] || null,
    paidTotal: netPaidSum,
    balanceDue,
    feeStatus: derivedStatus
  };
}

// GET /api/fees/ledger?financialYearId=&page=1&limit=10&search=&status=&classId=&sectionName=
const getFeeLedger = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    search = '',
    status = 'All',
    classId = 'All',
    sectionName = 'All'
  } = req.query;

  if (!financialYearId) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false },
      stats: { totalStudents: 0, paidCount: 0, dueCount: 0, totalCollected: 0, totalReceipts: 0 }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const enrollmentFilter = { financialYearId };
  if (classId && classId !== 'All') enrollmentFilter.classId = classId;
  if (sectionName && sectionName !== 'All') {
    enrollmentFilter.sectionName = String(sectionName).trim().toUpperCase();
  }
  if (status === 'Paid') enrollmentFilter.feeStatus = 'Paid';
  else if (status === 'Unpaid' || status === 'Due') {
    enrollmentFilter.feeStatus = { $in: ['Pending', 'Partial'] };
  } else if (status === 'Partial' || status === 'Pending') {
    enrollmentFilter.feeStatus = status;
  }

  if (search.trim()) {
    const rawSearch = search.trim();
    const safeSearch = rawSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safeSearch, 'i');
    const matchedStudentIds = await Student.find({
      $or: [
        { name: regex },
        { admissionNo: regex },
        { guardianName: regex },
        { phone: regex },
        { apaarId: regex }
      ]
    }).distinct('_id');

    const rollCandidate = Number(rawSearch.replace(/^#/, ''));
    if (Number.isInteger(rollCandidate) && rollCandidate > 0) {
      enrollmentFilter.$or = [{ studentId: { $in: matchedStudentIds } }, { rollNo: rollCandidate }];
    } else {
      enrollmentFilter.studentId = { $in: matchedStudentIds };
    }
  }

  const [
    enrollments,
    total,
    config,
    slabs,
    totalStudents,
    paidCount,
    receiptAgg
  ] = await Promise.all([
    StudentEnrollment.find(enrollmentFilter)
      .populate('studentId')
      .sort({ className: 1, sectionName: 1, rollNo: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentEnrollment.countDocuments(enrollmentFilter),
    FeeSetupConfig.findOne({ financialYearId }).lean(),
    ClassFeeSlab.find({ financialYearId }).lean(),
    StudentEnrollment.countDocuments({ financialYearId }),
    StudentEnrollment.countDocuments({ financialYearId, feeStatus: 'Paid' }),
    FeeReceipt.aggregate([
      { $match: { financialYearId: new (require('mongoose').Types.ObjectId)(financialYearId) } },
      { $group: { _id: null, totalCollected: { $sum: '$netPaid' }, totalReceipts: { $sum: 1 } } }
    ])
  ]);

  const studentIds = enrollments.filter((e) => e.studentId).map((e) => e.studentId._id);
  const receipts = studentIds.length
    ? await FeeReceipt.find({ financialYearId, studentId: { $in: studentIds } })
        .sort({ paidAt: -1 })
        .lean()
    : [];

  const receiptsByStudent = new Map();
  for (const r of receipts) {
    const sid = String(r.studentId);
    if (!receiptsByStudent.has(sid)) receiptsByStudent.set(sid, []);
    receiptsByStudent.get(sid).push(r);
  }

  const slabByClassId = new Map(slabs.map((s) => [String(s.classId), s]));

  const rows = enrollments
    .filter((en) => en.studentId)
    .map((en) => {
      const stu = en.studentId;
      const stuReceipts = receiptsByStudent.get(String(stu._id)) || [];
      const slab = slabByClassId.get(String(en.classId)) || null;
      const summary = computeStudentFeeSummary(en, stu, config, slab, stuReceipts);

      return {
        studentId: stu._id,
        enrollmentId: en._id,
        admissionNo: stu.admissionNo,
        name: stu.name,
        guardianName: stu.guardianName,
        phone: stu.phone,
        category: stu.category,
        transportMode: stu.transportMode,
        transportSlabName: stu.transportSlabName || '',
        classId: en.classId,
        className: en.className,
        sectionName: en.sectionName,
        rollNo: en.rollNo,
        latestReceipt: stuReceipts[0] || null,
        ...summary
      };
    });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const totalCollected = receiptAgg[0]?.totalCollected || 0;
  const totalReceipts = receiptAgg[0]?.totalReceipts || 0;

  res.status(200).json({
    success: true,
    data: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    },
    stats: {
      totalStudents,
      paidCount,
      dueCount: Math.max(0, totalStudents - paidCount),
      totalCollected,
      totalReceipts
    }
  });
});

// GET /api/fees/receipts?financialYearId=&studentId=&page=1&limit=10&search=
const listFeeReceipts = asyncHandler(async (req, res) => {
  const { financialYearId, studentId = '', search = '' } = req.query;
  if (!financialYearId) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { financialYearId };
  if (studentId) filter.studentId = studentId;
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ receiptNo: regex }, { studentName: regex }, { admissionNo: regex }];
  }

  const [rows, total] = await Promise.all([
    FeeReceipt.find(filter).sort({ paidAt: -1 }).skip(skip).limit(limit).lean(),
    FeeReceipt.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function recordFeeReceipt({
  financialYearId,
  studentId,
  periodLabels,
  baseAmount,
  lateFee = 0,
  extraDiscount = 0,
  paymentMode = 'UPI',
  paymentSource = 'Counter',
  gatewayOrderId = '',
  transactionRef = '',
  remarks = '',
  collectedBy = null,
  collectedByName = 'Staff',
  collectedByRole = 'accountant',
  exactRemainingMatch = false
}) {
  const [fy, student, enrollment, config] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    Student.findById(studentId).lean(),
    StudentEnrollment.findOne({ financialYearId, studentId }).lean(),
    FeeSetupConfig.findOne({ financialYearId }).lean()
  ]);

  if (!fy) throw createHttpError(404, 'Financial Year not found.');
  if (fy.isLocked) {
    throw createHttpError(403, `FY ${fy.label} is locked. Unlock it first to collect fees.`);
  }
  if (!student || !enrollment) {
    throw createHttpError(404, `Student enrollment not found in FY ${fy.label}.`);
  }

  const slab = await ClassFeeSlab.findOne({ financialYearId, classId: enrollment.classId }).lean();
  const existingReceipts = await FeeReceipt.find({ financialYearId, studentId }).lean();
  const summary = computeStudentFeeSummary(enrollment, student, config, slab, existingReceipts);

  const uniqueSelected = [...new Set(periodLabels)];
  for (const p of uniqueSelected) {
    if (!summary.periods.includes(p)) {
      throw createHttpError(400, `"${p}" is not valid for current ${summary.billingCycle} billing cycle.`);
    }
    if (summary.paidPeriods.includes(p)) {
      throw createHttpError(409, `Fee for "${p}" is already paid for ${student.name}.`);
    }
  }

  let computedBase = 0;
  if (typeof baseAmount === 'number') {
    computedBase = baseAmount;
  } else if (exactRemainingMatch && uniqueSelected.length === summary.pendingPeriods.length) {
    computedBase = summary.balanceDue;
  } else {
    computedBase = summary.installmentAmount * uniqueSelected.length;
    if (exactRemainingMatch) {
      computedBase = Math.min(summary.balanceDue, computedBase);
    }
  }

  const netPaid = Math.max(0, computedBase + Number(lateFee || 0) - Number(extraDiscount || 0));
  const receiptNo = await generateReceiptNo(fy.label);

  const created = await FeeReceipt.create({
    receiptNo,
    financialYearId: fy._id,
    studentId: student._id,
    enrollmentId: enrollment._id,
    admissionNo: student.admissionNo,
    studentName: student.name,
    className: enrollment.className,
    sectionName: enrollment.sectionName,
    periodLabels: uniqueSelected,
    baseAmount: computedBase,
    lateFee: Number(lateFee || 0),
    extraDiscount: Number(extraDiscount || 0),
    netPaid,
    paymentMode,
    paymentSource,
    gatewayOrderId,
    transactionRef,
    remarks,
    collectedBy,
    collectedByName,
    collectedByRole
  });

  const nextSummary = computeStudentFeeSummary(
    enrollment,
    student,
    config,
    slab,
    [...existingReceipts, created.toObject()]
  );

  await StudentEnrollment.updateOne(
    { _id: enrollment._id },
    { $set: { feeStatus: nextSummary.feeStatus } }
  );

  return { created, student, enrollment, fy, nextSummary, netPaid };
}

// POST /api/fees/collect
const collectStudentFee = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    studentId,
    periodLabels,
    baseAmount,
    lateFee = 0,
    extraDiscount = 0,
    paymentMode = 'UPI',
    transactionRef = '',
    remarks = ''
  } = req.body;

  const discountVal = Number(extraDiscount || 0);
  if (discountVal > 0) {
    const concessionRule = await ApprovalRule.findOne({
      isActive: true,
      $or: [{ eventKey: 'FEE_CONCESSION' }, { triggerName: /Fee Concession/i }]
    }).lean();

    if (concessionRule && discountVal > Number(concessionRule.thresholdValue || 0)) {
      const approverLabel =
        concessionRule.level2Approver?.trim() ||
        concessionRule.level1Verifier?.trim() ||
        concessionRule.escalationTo?.trim() ||
        'Principal';
      const allowedRoles = resolveAllowedRolesFromLabel(approverLabel);
      const canApproveHighConcession = allowedRoles.includes(req.user.role);
      if (!canApproveHighConcession) {
        return res.status(403).json({
          success: false,
          message: `Workflow "${concessionRule.triggerName}" limits counter discount to ₹${Number(concessionRule.thresholdValue || 0).toLocaleString('en-IN')}. Higher discount requires ${approverLabel} approval.`
        });
      }
      await Notification.create({
        title: `High Fee Concession Applied (₹${discountVal.toLocaleString('en-IN')})`,
        message: `${req.user.name || req.user.role} applied ₹${discountVal.toLocaleString('en-IN')} concession exceeding ₹${Number(concessionRule.thresholdValue || 0).toLocaleString('en-IN')} workflow cap.`,
        type: 'approval',
        targetRoles: ['super_admin', 'principal'],
        link: '/fees-payroll',
        refId: `fee-concession-${studentId}-${Date.now()}`
      });
    }
  }

  const { created, student, netPaid } = await recordFeeReceipt({
    financialYearId,
    studentId,
    periodLabels,
    baseAmount,
    lateFee,
    extraDiscount,
    paymentMode,
    paymentSource: 'Counter',
    transactionRef,
    remarks,
    collectedBy: req.user._id,
    collectedByName: req.user.name || 'Staff',
    collectedByRole: req.user.role
  });

  res.status(201).json({
    success: true,
    message: `Collected ₹${netPaid.toLocaleString('en-IN')} (${created.receiptNo}) from ${student.name}.`,
    data: created.toObject()
  });
});

// DELETE /api/fees/receipts/:id
const voidFeeReceipt = asyncHandler(async (req, res) => {
  const receipt = await FeeReceipt.findById(req.params.id).lean();
  if (!receipt) {
    return res.status(404).json({ success: false, message: 'Receipt not found.' });
  }

  const fy = await FinancialYear.findById(receipt.financialYearId).lean();
  if (fy?.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Cannot void receipt.`
    });
  }

  await FeeReceipt.findByIdAndDelete(receipt._id);

  const [student, enrollment, config, remainingReceipts] = await Promise.all([
    Student.findById(receipt.studentId).lean(),
    StudentEnrollment.findById(receipt.enrollmentId).lean(),
    FeeSetupConfig.findOne({ financialYearId: receipt.financialYearId }).lean(),
    FeeReceipt.find({
      financialYearId: receipt.financialYearId,
      studentId: receipt.studentId
    }).lean()
  ]);

  if (student && enrollment) {
    const slab = await ClassFeeSlab.findOne({
      financialYearId: receipt.financialYearId,
      classId: enrollment.classId
    }).lean();
    const nextSummary = computeStudentFeeSummary(enrollment, student, config, slab, remainingReceipts);
    await StudentEnrollment.updateOne(
      { _id: enrollment._id },
      { $set: { feeStatus: nextSummary.feeStatus } }
    );
  }

  res.status(200).json({
    success: true,
    message: `Voided receipt ${receipt.receiptNo}.`
  });
});

// GET /api/fees/payroll?financialYearId=&month=YYYY-MM&page=1&limit=10&search=&status=
const getPayrollRegister = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    month = new Date().toISOString().slice(0, 7),
    search = '',
    status = 'All'
  } = req.query;

  if (!financialYearId) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false },
      stats: { totalStaff: 0, paidCount: 0, pendingCount: 0, totalDisbursed: 0 }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const staffFilter = { isActive: true };
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    staffFilter.$or = [{ name: regex }, { empCode: regex }, { dept: regex }];
  }

  const [allActiveIds, monthPayouts] = await Promise.all([
    StaffProfile.find({ isActive: true }).distinct('_id'),
    SalaryPayout.find({ financialYearId, month }).lean()
  ]);

  const payoutByStaffId = new Map(monthPayouts.map((p) => [String(p.staffId), p]));
  const paidStaffIds = monthPayouts.map((p) => p.staffId);

  if (status === 'Paid') {
    staffFilter._id = { $in: paidStaffIds };
  } else if (status === 'Pending') {
    staffFilter._id = { $nin: paidStaffIds };
  }

  const [staffRows, total] = await Promise.all([
    StaffProfile.find(staffFilter)
      .select('_id empCode name role dept designation salaryGross')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StaffProfile.countDocuments(staffFilter)
  ]);

  const rows = staffRows.map((st) => {
    const payout = payoutByStaffId.get(String(st._id)) || null;
    const defaultGross = parseSalaryAmount(st.salaryGross);
    return {
      staffId: st._id,
      empCode: st.empCode,
      name: st.name,
      role: st.role,
      dept: st.dept,
      designation: st.designation,
      month,
      grossSalary: payout ? payout.grossSalary : defaultGross,
      deductions: payout ? payout.deductions : 0,
      bonus: payout ? payout.bonus : 0,
      netPay: payout ? payout.netPay : defaultGross,
      paymentMode: payout?.paymentMode || 'NEFT',
      utrNo: payout?.utrNo || '',
      paidByName: payout?.paidByName || '',
      paidAt: payout?.paidAt || null,
      payoutId: payout?._id || null,
      status: payout ? 'Paid' : 'Pending'
    };
  });

  const totalDisbursed = monthPayouts.reduce((s, p) => s + Number(p.netPay || 0), 0);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    stats: {
      totalStaff: allActiveIds.length,
      paidCount: monthPayouts.length,
      pendingCount: Math.max(0, allActiveIds.length - monthPayouts.length),
      totalDisbursed
    }
  });
});

// POST /api/fees/payroll/pay
const releaseStaffSalary = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    staffId,
    month,
    grossSalary,
    deductions = 0,
    bonus = 0,
    paymentMode = 'NEFT',
    utrNo = '',
    notes = ''
  } = req.body;

  const [fy, staff] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    StaffProfile.findById(staffId).lean()
  ]);

  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Cannot release salary.`
    });
  }
  if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found.' });

  const exists = await SalaryPayout.exists({ financialYearId, staffId, month });
  if (exists) {
    return res.status(409).json({
      success: false,
      message: `Salary for ${staff.name} (${month}) has already been paid.`
    });
  }

  const netPay = Math.max(0, Number(grossSalary) + Number(bonus || 0) - Number(deductions || 0));
  const autoUtr = utrNo.trim() || `NEFT/${Date.now().toString().slice(-7)}`;

  const created = await SalaryPayout.create({
    financialYearId: fy._id,
    staffId: staff._id,
    empCode: staff.empCode,
    staffName: staff.name,
    role: staff.role,
    dept: staff.dept,
    month,
    grossSalary: Number(grossSalary),
    deductions: Number(deductions || 0),
    bonus: Number(bonus || 0),
    netPay,
    paymentMode,
    utrNo: autoUtr,
    notes,
    status: 'Paid',
    paidBy: req.user._id,
    paidByName: req.user.name || 'Admin'
  });

  res.status(201).json({
    success: true,
    message: `Released ₹${netPay.toLocaleString('en-IN')} salary to ${staff.name} (${month}).`,
    data: created.toObject()
  });
});

module.exports = {
  computeStudentFeeSummary,
  recordFeeReceipt,
  getFeeLedger,
  listFeeReceipts,
  collectStudentFee,
  voidFeeReceipt,
  getPayrollRegister,
  releaseStaffSalary
};
