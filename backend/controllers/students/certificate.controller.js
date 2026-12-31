const { CertificateRequest } = require('../../models/students/CertificateRequest');
const { Student } = require('../../models/students/Student');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { FeeSetupConfig, ClassFeeSlab } = require('../../models/finance/FeeStructure');
const { FeeReceipt } = require('../../models/finance/FeeReceipt');
const { Notification } = require('../../models/auth/Notification');
const { ApprovalRule } = require('../../models/school/WorkflowSetting');
const { computeStudentFeeSummary } = require('../finance/feesPayroll.controller');
const { asyncHandler } = require('../../utils/asyncHandler');

function getCertPrefix(type = '') {
  if (type.includes('Transfer')) return 'TC';
  if (type.includes('Bonafide')) return 'BON';
  if (type.includes('Character')) return 'CHR';
  return 'FEE';
}

async function generateRequestNo(fyLabel = '') {
  const yr = (/^\d{2}(\d{2})/.exec(String(fyLabel).trim()) || [])[1] || String(new Date().getFullYear()).slice(-2);
  const count = await CertificateRequest.countDocuments();
  let seq = 1001 + count;
  let code = `REQ-${yr}-${seq}`;
  while (await CertificateRequest.exists({ requestNo: code })) {
    seq += 1;
    code = `REQ-${yr}-${seq}`;
  }
  return code;
}

async function generateCertificateNo(type = '', fyLabel = '') {
  const prefix = getCertPrefix(type);
  const label = String(fyLabel || '26-27').replace(/\s+/g, '');
  const issuedCount = await CertificateRequest.countDocuments({ certificateNo: { $ne: '' } });
  let seq = 1001 + issuedCount;
  let code = `${prefix}/${label}/${seq}`;
  while (await CertificateRequest.exists({ certificateNo: code })) {
    seq += 1;
    code = `${prefix}/${label}/${seq}`;
  }
  return code;
}

async function computeLiveFeeStatus(fyId, student, enrollment) {
  const [config, slab, receipts] = await Promise.all([
    FeeSetupConfig.findOne({ financialYearId: fyId }).lean(),
    ClassFeeSlab.findOne({ financialYearId: fyId, classId: enrollment.classId }).lean(),
    FeeReceipt.find({ financialYearId: fyId, studentId: student._id }).lean()
  ]);
  const summary = computeStudentFeeSummary(enrollment, student, config, slab, receipts);
  return {
    feeClear: Number(summary.balanceDue || 0) <= 0,
    feePendingAmount: Number(summary.balanceDue || 0),
    feePaidTotal: Number(summary.paidTotal || 0),
    libraryClear: true,
    transportClear: true
  };
}

// STUDENT: GET /api/student-portal/certificates?financialYearId=&page=1&limit=10
const listMyCertificates = asyncHandler(async (req, res) => {
  const years = await FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean();
  const requestedFy = req.query.financialYearId;
  const currentYear =
    (requestedFy && years.find((y) => String(y._id) === String(requestedFy))) ||
    years.find((y) => y.isActive) ||
    years[0] ||
    null;

  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      feeNoc: { feeClear: true, feePendingAmount: 0, feePaidTotal: 0 },
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const enrollment = await StudentEnrollment.findOne({
    financialYearId: currentYear._id,
    studentId: req.student._id
  }).lean();

  const filter = { financialYearId: currentYear._id, studentId: req.student._id };
  const [rows, total, feeNoc] = await Promise.all([
    CertificateRequest.find(filter)
      .populate('studentId', 'dob gender fatherName motherName guardianName apaarId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CertificateRequest.countDocuments(filter),
    enrollment
      ? computeLiveFeeStatus(currentYear._id, req.student, enrollment)
      : Promise.resolve({ feeClear: true, feePendingAmount: 0, feePaidTotal: 0 })
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    feeNoc,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// STUDENT: POST /api/student-portal/certificates
const submitCertificateRequest = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    certificateType,
    purpose,
    lastAttendedDate = '',
    destinationSchool = '',
    remarks = ''
  } = req.body;

  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Certificate requests are closed.`
    });
  }

  const enrollment = await StudentEnrollment.findOne({
    financialYearId: fy._id,
    studentId: req.student._id
  }).lean();
  if (!enrollment) {
    return res.status(404).json({
      success: false,
      message: `No active class enrollment found in FY ${fy.label}.`
    });
  }

  const existingOpen = await CertificateRequest.findOne({
    financialYearId: fy._id,
    studentId: req.student._id,
    certificateType,
    status: { $in: ['Pending', 'Under Review'] }
  }).lean();
  if (existingOpen) {
    return res.status(409).json({
      success: false,
      message: `You already have an active "${certificateType}" request (${existingOpen.requestNo}).`
    });
  }

  const [requestNo, nocChecks] = await Promise.all([
    generateRequestNo(fy.label),
    computeLiveFeeStatus(fy._id, req.student, enrollment)
  ]);

  const created = await CertificateRequest.create({
    requestNo,
    financialYearId: fy._id,
    studentId: req.student._id,
    enrollmentId: enrollment._id,
    admissionNo: req.student.admissionNo,
    studentName: req.student.name,
    guardianName: req.student.fatherName || req.student.guardianName || '',
    className: enrollment.className,
    sectionName: enrollment.sectionName,
    rollNo: enrollment.rollNo || 0,
    certificateType,
    purpose,
    lastAttendedDate,
    destinationSchool,
    remarks,
    nocChecks
  });

  await Notification.create({
    title: `${certificateType} Request (${created.requestNo})`,
    message: `${req.student.name} (${enrollment.className}-${enrollment.sectionName}, Adm: ${req.student.admissionNo}) requested ${certificateType}.`,
    type: 'approval',
    targetRoles: ['super_admin', 'admin', 'principal', 'accountant'],
    link: '/approvals',
    refId: `cert-${created._id}`
  });

  res.status(201).json({
    success: true,
    message: `${certificateType} request (${created.requestNo}) sent to School Office.`,
    data: created.toObject()
  });
});

// STUDENT: DELETE /api/student-portal/certificates/:id
const cancelMyCertificateRequest = asyncHandler(async (req, res) => {
  const doc = await CertificateRequest.findOne({
    _id: req.params.id,
    studentId: req.student._id
  });
  if (!doc) return res.status(404).json({ success: false, message: 'Certificate request not found.' });
  if (doc.status !== 'Pending') {
    return res.status(400).json({
      success: false,
      message: 'Only Pending certificate requests can be cancelled.'
    });
  }

  await doc.deleteOne();
  await Notification.deleteMany({ refId: `cert-${doc._id}` });

  res.status(200).json({
    success: true,
    message: `Cancelled certificate request ${doc.requestNo}.`
  });
});

// ADMIN / OFFICE: GET /api/certificates?financialYearId=&status=All&certificateType=All&search=&page=1&limit=10
const listCertificateRequestsAdmin = asyncHandler(async (req, res) => {
  const { financialYearId, status = 'All', certificateType = 'All', search = '' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const baseFilter = {};
  if (financialYearId) baseFilter.financialYearId = financialYearId;

  const filter = { ...baseFilter };
  if (status && status !== 'All') filter.status = status;
  if (certificateType && certificateType !== 'All') filter.certificateType = certificateType;
  if (search.trim()) {
    const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safe, 'i');
    filter.$or = [
      { requestNo: regex },
      { certificateNo: regex },
      { studentName: regex },
      { admissionNo: regex }
    ];
  }

  const [rows, total, pending, underReview, issued, rejected] = await Promise.all([
    CertificateRequest.find(filter)
      .populate('studentId', 'dob gender fatherName motherName guardianName apaarId status')
      .populate('financialYearId', 'label')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CertificateRequest.countDocuments(filter),
    CertificateRequest.countDocuments({ ...baseFilter, status: 'Pending' }),
    CertificateRequest.countDocuments({ ...baseFilter, status: 'Under Review' }),
    CertificateRequest.countDocuments({ ...baseFilter, status: 'Approved & Issued' }),
    CertificateRequest.countDocuments({ ...baseFilter, status: 'Rejected' })
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    stats: { pending, underReview, issued, rejected },
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// ADMIN / OFFICE: PATCH /api/certificates/:id/review
const reviewCertificateRequest = asyncHandler(async (req, res) => {
  const { status, adminRemarks = '', forceOverrideFeeNoc = false } = req.body;
  const doc = await CertificateRequest.findById(req.params.id);
  if (!doc) {
    return res.status(404).json({ success: false, message: 'Certificate request not found.' });
  }

  const [fy, student, enrollment] = await Promise.all([
    FinancialYear.findById(doc.financialYearId).lean(),
    Student.findById(doc.studentId).lean(),
    StudentEnrollment.findById(doc.enrollmentId).lean()
  ]);

  if (fy?.isLocked) {
    return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });
  }

  if (student && enrollment) {
    doc.nocChecks = await computeLiveFeeStatus(doc.financialYearId, student, enrollment);
  }

  if (status === 'Approved & Issued') {
    if (doc.certificateType === 'Transfer Certificate (TC)') {
      const tcRule = await ApprovalRule.findOne({
        isActive: true,
        $or: [{ eventKey: 'TC_ISSUE' }, { triggerName: /Transfer Certificate/i }]
      }).lean();

      if (tcRule && tcRule.level1Verifier?.trim() && doc.status === 'Pending' && !forceOverrideFeeNoc) {
        return res.status(400).json({
          success: false,
          message: `Workflow "${tcRule.triggerName}" requires Level 1 verification (${tcRule.level1Verifier}) via "Under Review" before ${tcRule.level2Approver || 'Principal'} final issue.`
        });
      }

      if (!doc.nocChecks.feeClear && !forceOverrideFeeNoc) {
        return res.status(400).json({
          success: false,
          message: `Fee balance of ₹${doc.nocChecks.feePendingAmount.toLocaleString('en-IN')} is pending. Clear dues or enable Admin Fee NOC override to issue TC.`
        });
      }
    }

    if (!doc.certificateNo) {
      doc.certificateNo = await generateCertificateNo(doc.certificateType, fy?.label);
    }
    doc.issuedAt = new Date();

    if (doc.certificateType === 'Transfer Certificate (TC)') {
      await Promise.all([
        Student.updateOne({ _id: doc.studentId }, { $set: { status: 'TC Issued' } }),
        StudentEnrollment.updateOne({ _id: doc.enrollmentId }, { $set: { status: 'TC Issued' } })
      ]);
    }
  }

  doc.status = status;
  doc.adminRemarks = adminRemarks;
  doc.reviewedBy = req.user._id;
  doc.reviewedByName = req.user.name || 'School Admin';
  await doc.save();

  await Notification.create({
    title: `${doc.certificateType}: ${status}`,
    message:
      status === 'Approved & Issued'
        ? `Your ${doc.certificateType} (${doc.certificateNo}) is approved and ready to print/download.`
        : `Your ${doc.certificateType} (${doc.requestNo}) status changed to ${status}.${adminRemarks ? ` Note: ${adminRemarks}` : ''}`,
    type: 'certificate',
    targetRoles: ['student'],
    targetStudentId: doc.studentId,
    targetTab: 'certificates-req',
    refId: `cert-review-${doc._id}-${status}`
  });

  const populated = await CertificateRequest.findById(doc._id)
    .populate('studentId', 'dob gender fatherName motherName guardianName apaarId status')
    .populate('financialYearId', 'label')
    .lean();

  res.status(200).json({
    success: true,
    message:
      status === 'Approved & Issued'
        ? `${doc.certificateType} (${doc.certificateNo}) approved & issued!`
        : `Request ${doc.requestNo} marked as ${status}.`,
    data: populated
  });
});

module.exports = {
  listMyCertificates,
  submitCertificateRequest,
  cancelMyCertificateRequest,
  listCertificateRequestsAdmin,
  reviewCertificateRequest
};
