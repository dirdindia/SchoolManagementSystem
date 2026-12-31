const { ParentGrievance } = require('../../models/students/ParentGrievance');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { Notification } = require('../../models/auth/Notification');
const { asyncHandler } = require('../../utils/asyncHandler');

async function generateTicketNo(fyLabel = '') {
  const yr = (/^\d{2}(\d{2})/.exec(String(fyLabel).trim()) || [])[1] || String(new Date().getFullYear()).slice(-2);
  const count = await ParentGrievance.countDocuments();
  let seq = 1001 + count;
  let code = `GRV-${yr}-${seq}`;
  while (await ParentGrievance.exists({ ticketNo: code })) {
    seq += 1;
    code = `GRV-${yr}-${seq}`;
  }
  return code;
}

async function resolveYear(requestedFyId) {
  const years = await FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean();
  return (
    (requestedFyId && years.find((y) => String(y._id) === String(requestedFyId))) ||
    years.find((y) => y.isActive) ||
    years[0] ||
    null
  );
}

// PARENT: GET /api/parent-portal/grievances?financialYearId=&status=All&page=1&limit=8
const listMyGrievances = asyncHandler(async (req, res) => {
  const currentYear = await resolveYear(req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 8, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 8));
  const skip = (page - 1) * limit;

  const filter = { financialYearId: currentYear._id, studentId: req.student._id };
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  const [rows, total] = await Promise.all([
    ParentGrievance.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ParentGrievance.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// PARENT: POST /api/parent-portal/grievances
const submitGrievance = asyncHandler(async (req, res) => {
  const { financialYearId, category, priority, isAnonymous, subject, description } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  const enrollment = await StudentEnrollment.findOne({
    financialYearId: fy._id,
    studentId: req.student._id
  }).lean();

  const ticketNo = await generateTicketNo(fy.label);
  const doc = await ParentGrievance.create({
    ticketNo,
    financialYearId: fy._id,
    studentId: req.student._id,
    studentName: req.student.name,
    admissionNo: req.student.admissionNo || '',
    classLabel: enrollment ? `${enrollment.className}-${enrollment.sectionName}` : '',
    guardianName: req.guardianName || req.student.guardianName || 'Parent',
    parentPhone: req.student.phone || '',
    category,
    priority,
    isAnonymous: Boolean(isAnonymous),
    subject: subject.trim(),
    description: description.trim()
  });

  await Notification.create({
    title: `${priority === 'Urgent' ? 'URGENT ' : ''}Parent ${category}: ${doc.ticketNo}`,
    message: `${isAnonymous ? 'Anonymous Guardian' : `${doc.guardianName} (${req.student.name})`}: ${doc.subject}`,
    type: 'grievance',
    targetRoles: ['super_admin', 'admin', 'principal', 'coordinator'],
    link: '/approvals',
    refId: `grievance-${doc._id}`
  });

  res.status(201).json({
    success: true,
    message: `Submitted ticket ${doc.ticketNo}. School Office has been notified.`,
    data: doc.toObject()
  });
});

// PARENT: DELETE /api/parent-portal/grievances/:id
const withdrawGrievance = asyncHandler(async (req, res) => {
  const doc = await ParentGrievance.findOne({ _id: req.params.id, studentId: req.student._id });
  if (!doc) return res.status(404).json({ success: false, message: 'Ticket not found.' });
  if (doc.status !== 'Open') {
    return res.status(400).json({
      success: false,
      message: `Cannot withdraw a ticket that is already ${doc.status}.`
    });
  }

  await doc.deleteOne();
  await Notification.deleteMany({ refId: `grievance-${doc._id}` });
  res.status(200).json({ success: true, message: `Withdrew ticket ${doc.ticketNo}.` });
});

// ADMIN / PRINCIPAL: GET /api/parent-grievances?financialYearId=&status=All&category=All&search=&page=1&limit=10
const listGrievancesAdmin = asyncHandler(async (req, res) => {
  const currentYear = await resolveYear(req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      stats: { open: 0, inReview: 0, resolved: 0, urgent: 0 },
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const baseFilter = { financialYearId: currentYear._id };
  const filter = { ...baseFilter };

  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;
  if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;

  if (req.query.search && req.query.search.trim()) {
    const safe = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safe, 'i');
    filter.$or = [{ ticketNo: regex }, { subject: regex }, { description: regex }, { category: regex }];
  }

  const [rawRows, total, open, inReview, resolved, urgent] = await Promise.all([
    ParentGrievance.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ParentGrievance.countDocuments(filter),
    ParentGrievance.countDocuments({ ...baseFilter, status: 'Open' }),
    ParentGrievance.countDocuments({ ...baseFilter, status: 'In Review' }),
    ParentGrievance.countDocuments({ ...baseFilter, status: 'Resolved' }),
    ParentGrievance.countDocuments({ ...baseFilter, priority: 'Urgent', status: { $ne: 'Resolved' } })
  ]);

  const rows = rawRows.map((r) =>
    r.isAnonymous
      ? {
          ...r,
          studentName: 'Anonymous Parent',
          guardianName: 'Identity Protected',
          admissionNo: 'CONFIDENTIAL',
          parentPhone: ''
        }
      : r
  );

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    stats: { open, inReview, resolved, urgent },
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// ADMIN / PRINCIPAL: PATCH /api/parent-grievances/:id/review
const reviewGrievanceAdmin = asyncHandler(async (req, res) => {
  const { status, adminResponse = '' } = req.body;
  const doc = await ParentGrievance.findById(req.params.id);
  if (!doc) return res.status(404).json({ success: false, message: 'Grievance ticket not found.' });

  const fy = await FinancialYear.findById(doc.financialYearId).lean();
  if (fy?.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  const reviewerName = req.user.name || req.user.role || 'School Admin';
  doc.status = status;
  if (adminResponse.trim()) {
    doc.adminResponse = adminResponse.trim();
  } else if (status === 'In Review' && !doc.adminResponse) {
    doc.adminResponse = `Picked up for review by ${reviewerName}.`;
  } else if (status === 'Resolved' && !doc.adminResponse) {
    doc.adminResponse = `Resolved by ${reviewerName}.`;
  }

  if (status === 'Resolved') {
    doc.resolvedByName = reviewerName;
    doc.resolvedAt = new Date();
  }
  await doc.save();

  await Notification.create({
    title: `Ticket ${doc.ticketNo} ${status}`,
    message: `${doc.subject}: ${doc.adminResponse}`,
    type: 'grievance',
    targetRoles: ['parent'],
    targetStudentId: doc.studentId,
    targetTab: 'grievance',
    link: '/grievance',
    refId: `grievance-update-${doc._id}-${Date.now()}`
  });

  res.status(200).json({
    success: true,
    message: `Ticket ${doc.ticketNo} marked as ${status}.`,
    data: doc.toObject()
  });
});

module.exports = {
  listMyGrievances,
  submitGrievance,
  withdrawGrievance,
  listGrievancesAdmin,
  reviewGrievanceAdmin
};
