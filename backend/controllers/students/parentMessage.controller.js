const { ParentMessage } = require('../../models/students/ParentMessage');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { Notification } = require('../../models/auth/Notification');
const { asyncHandler } = require('../../utils/asyncHandler');

const LEADERSHIP_ROLES = ['super_admin', 'admin', 'principal', 'coordinator'];

async function resolveTargetYear(requestedFyId) {
  const years = await FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean();
  const currentYear =
    (requestedFyId && years.find((y) => String(y._id) === String(requestedFyId))) ||
    years.find((y) => y.isActive) ||
    years[0] ||
    null;
  return currentYear;
}

// PARENT: GET /api/parent-portal/messages?financialYearId=&page=1&limit=10
const listChildMessagesForParent = asyncHandler(async (req, res) => {
  const currentYear = await resolveTargetYear(req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      classTeacherName: '',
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

  const allocation = enrollment
    ? await ClassAllocation.findOne({
        financialYearId: currentYear._id,
        classId: enrollment.classId,
        sectionName: enrollment.sectionName
      }).lean()
    : null;

  const filter = { financialYearId: currentYear._id, studentId: req.student._id };
  const [rows, total] = await Promise.all([
    ParentMessage.find(filter).sort({ lastMessageAt: -1 }).skip(skip).limit(limit).lean(),
    ParentMessage.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    classTeacherName: allocation?.classTeacherName || 'Class Teacher',
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// PARENT: POST /api/parent-portal/messages
const createChildMessageThread = asyncHandler(async (req, res) => {
  const { financialYearId, subject, message } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  const enrollment = await StudentEnrollment.findOne({
    financialYearId: fy._id,
    studentId: req.student._id
  }).lean();

  let teacherUserId = null;
  let teacherName = 'Class Teacher';
  if (enrollment) {
    const allocation = await ClassAllocation.findOne({
      financialYearId: fy._id,
      classId: enrollment.classId,
      sectionName: enrollment.sectionName
    }).lean();
    if (allocation?.classTeacherId) {
      const staff = await StaffProfile.findById(allocation.classTeacherId).select('user name').lean();
      if (staff) {
        teacherUserId = staff.user || null;
        teacherName = staff.name || allocation.classTeacherName || teacherName;
      }
    } else if (allocation?.classTeacherName) {
      teacherName = allocation.classTeacherName;
    }
  }

  const thread = await ParentMessage.create({
    financialYearId: fy._id,
    studentId: req.student._id,
    studentName: req.student.name,
    admissionNo: req.student.admissionNo || '',
    classId: enrollment?.classId || null,
    className: enrollment?.className || '',
    sectionName: enrollment?.sectionName || '',
    guardianName: req.guardianName || req.student.guardianName || 'Parent',
    parentPhone: req.student.phone || '',
    teacherUserId,
    teacherName,
    subject: subject.trim(),
    status: 'Open',
    messages: [
      {
        senderRole: 'parent',
        senderName: req.guardianName || req.student.guardianName || 'Parent',
        text: message.trim()
      }
    ],
    lastMessageAt: new Date()
  });

  await Notification.create({
    title: `Parent Message: ${req.student.name}`,
    message: `${req.guardianName || 'Parent'} (${enrollment ? `${enrollment.className}-${enrollment.sectionName}` : 'Student'}): ${subject.trim()}`,
    type: 'message',
    targetRoles: teacherUserId ? ['teacher', 'principal', 'admin'] : ['teacher', 'principal', 'admin', 'super_admin'],
    targetUserId: teacherUserId || null,
    link: '/parent-messages',
    refId: `parent-msg-${thread._id}`
  });

  res.status(201).json({
    success: true,
    message: `Message sent to ${teacherName}.`,
    data: thread.toObject()
  });
});

// PARENT: POST /api/parent-portal/messages/:id/reply
const replyChildMessageThread = asyncHandler(async (req, res) => {
  const thread = await ParentMessage.findOne({ _id: req.params.id, studentId: req.student._id });
  if (!thread) return res.status(404).json({ success: false, message: 'Message thread not found.' });

  const fy = await FinancialYear.findById(thread.financialYearId).lean();
  if (fy?.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  thread.messages.push({
    senderRole: 'parent',
    senderName: req.guardianName || req.student.guardianName || 'Parent',
    text: req.body.message.trim(),
    sentAt: new Date()
  });
  thread.status = 'Open';
  thread.lastMessageAt = new Date();
  await thread.save();

  await Notification.create({
    title: `Parent Reply: ${thread.studentName}`,
    message: `${req.guardianName || 'Parent'} replied on "${thread.subject}".`,
    type: 'message',
    targetRoles: ['teacher', 'principal', 'admin'],
    targetUserId: thread.teacherUserId || null,
    link: '/parent-messages',
    refId: `parent-reply-${thread._id}-${Date.now()}`
  });

  res.status(200).json({
    success: true,
    message: 'Reply sent to Class Teacher.',
    data: thread.toObject()
  });
});

// TEACHER / STAFF: GET /api/staff-portal/parent-messages?financialYearId=&status=All&search=&page=1&limit=10
const listParentMessagesForStaff = asyncHandler(async (req, res) => {
  const currentYear = await resolveTargetYear(req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const staffProfile = await StaffProfile.findOne({
    $or: [{ user: req.user._id }, { email: req.user.email }]
  }).lean();

  const filter = { financialYearId: currentYear._id };
  if (!LEADERSHIP_ROLES.includes(req.user.role)) {
    const allocations = staffProfile?._id
      ? await ClassAllocation.find({
          financialYearId: currentYear._id,
          classTeacherId: staffProfile._id
        })
          .select('classId sectionName')
          .lean()
      : [];

    const scopeClauses = [{ teacherUserId: req.user._id }];
    for (const al of allocations) {
      scopeClauses.push({ classId: al.classId, sectionName: al.sectionName });
    }
    filter.$or = scopeClauses;
  }

  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  if (req.query.search && req.query.search.trim()) {
    const q = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(q, 'i');
    const searchClause = {
      $or: [{ studentName: regex }, { guardianName: regex }, { subject: regex }, { admissionNo: regex }]
    };
    filter.$and = filter.$and ? [...filter.$and, searchClause] : [searchClause];
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    ParentMessage.find(filter).sort({ lastMessageAt: -1 }).skip(skip).limit(limit).lean(),
    ParentMessage.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// TEACHER / STAFF: POST /api/staff-portal/parent-messages/:id/reply
const replyParentMessageForStaff = asyncHandler(async (req, res) => {
  const thread = await ParentMessage.findById(req.params.id);
  if (!thread) return res.status(404).json({ success: false, message: 'Message thread not found.' });

  const fy = await FinancialYear.findById(thread.financialYearId).lean();
  if (fy?.isLocked) return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });

  const senderName = req.user.name || 'Class Teacher';
  thread.messages.push({
    senderRole: 'teacher',
    senderName,
    text: req.body.message.trim(),
    sentAt: new Date()
  });
  thread.status = req.body.markResolved ? 'Resolved' : 'Replied';
  thread.teacherUserId = thread.teacherUserId || req.user._id;
  thread.teacherName = senderName;
  thread.lastMessageAt = new Date();
  await thread.save();

  await Notification.create({
    title: `Reply from ${senderName}`,
    message: `Regarding "${thread.subject}" (${thread.studentName}): ${req.body.message.trim().slice(0, 90)}`,
    type: 'message',
    targetRoles: ['parent'],
    targetStudentId: thread.studentId,
    targetTab: 'messages',
    link: '/messages',
    refId: `teacher-reply-${thread._id}-${Date.now()}`
  });

  res.status(200).json({
    success: true,
    message: `Reply sent to ${thread.guardianName}.`,
    data: thread.toObject()
  });
});

module.exports = {
  listChildMessagesForParent,
  createChildMessageThread,
  replyChildMessageThread,
  listParentMessagesForStaff,
  replyParentMessageForStaff
};
