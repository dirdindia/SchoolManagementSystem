const jwt = require('jsonwebtoken');
const { Student, DEFAULT_STUDENT_PASSWORD } = require('../models/Student');
const { StudentEnrollment } = require('../models/StudentEnrollment');
const { StudentLeave } = require('../models/StudentLeave');
const { FinancialYear, HolidayEvent } = require('../models/FinancialYear');
const { SchoolProfile } = require('../models/SchoolProfile');
const { PeriodSchedule, ClassTimetable, WEEK_DAYS } = require('../models/ClassTimetable');
const { ClassAllocation } = require('../models/ClassAllocation');
const { FeeSetupConfig, ClassFeeSlab } = require('../models/FeeStructure');
const { FeeReceipt } = require('../models/FeeReceipt');
const { Circular } = require('../models/Circular');
const { GradingScale } = require('../models/GradingScale');
const { Notification } = require('../models/Notification');
const { computeStudentFeeSummary } = require('./feesPayroll.controller');
const { asyncHandler } = require('../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function signStudentToken(student) {
  return jwt.sign(
    { id: student._id, role: 'student', admissionNo: student.admissionNo },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function normalizePhone(raw = '') {
  const digits = String(raw).replace(/[^\d]/g, '');
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

async function resolveStudentYear(studentId, requestedFyId) {
  const [years, enrollments] = await Promise.all([
    FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean(),
    StudentEnrollment.find({ studentId }).populate('financialYearId', 'label startDate endDate isActive isLocked').lean()
  ]);

  let currentYear = null;
  if (requestedFyId) {
    currentYear = years.find((y) => String(y._id) === String(requestedFyId)) || null;
  }
  if (!currentYear) {
    currentYear = years.find((y) => y.isActive) || years[0] || null;
  }

  const enrollment = currentYear
    ? enrollments.find((e) => String(e.financialYearId?._id || e.financialYearId) === String(currentYear._id)) || null
    : null;

  return { years, currentYear, enrollment, enrollments };
}

// POST /api/student-portal/login  (Mobile No. OR Email + Password)
const studentLogin = asyncHandler(async (req, res) => {
  const { identifier, password, studentId = '' } = req.body;
  const trimmed = String(identifier || '').trim();

  let query = { status: 'Active' };
  if (trimmed.includes('@')) {
    query.email = trimmed.toLowerCase();
  } else {
    const cleanPhone = normalizePhone(trimmed);
    const phoneChoices = cleanPhone ? [...new Set([trimmed, cleanPhone])] : [trimmed];
    query.phone = { $in: phoneChoices };
  }

  if (studentId) {
    query._id = studentId;
  }

  const candidates = await Student.find(query).select('+portalPassword');
  const verified = [];
  for (const stu of candidates) {
    const ok = await stu.comparePortalPassword(password);
    if (ok) verified.push(stu);
  }

  if (verified.length === 0) {
    return res.status(401).json({
      success: false,
      message: 'Invalid Mobile Number / Email or Password.'
    });
  }

  if (verified.length > 1) {
    const siblingIds = verified.map((s) => s._id);
    const activeFy = await FinancialYear.findOne({ isActive: true }).lean();
    const activeEnrollments = activeFy
      ? await StudentEnrollment.find({ financialYearId: activeFy._id, studentId: { $in: siblingIds } }).lean()
      : [];
    const enrollByStu = new Map(activeEnrollments.map((e) => [String(e.studentId), e]));

    return res.status(200).json({
      success: true,
      requiresProfileSelect: true,
      message: 'Multiple student profiles share this mobile number. Please select one.',
      profiles: verified.map((s) => {
        const en = enrollByStu.get(String(s._id));
        return {
          _id: s._id,
          name: s.name,
          admissionNo: s.admissionNo,
          classLabel: en ? `${en.className}-${en.sectionName}` : 'Enrolled'
        };
      })
    });
  }

  const student = verified[0];
  await Student.updateOne({ _id: student._id }, { $set: { lastPortalLoginAt: new Date() } });
  const token = signStudentToken(student);

  res.status(200).json({
    success: true,
    message: `Welcome, ${student.name}!`,
    token,
    student: {
      _id: student._id,
      admissionNo: student.admissionNo,
      name: student.name,
      email: student.email,
      phone: student.phone,
      house: student.house,
      usingDefaultPassword: !student.portalPassword
    }
  });
});

// POST /api/student-portal/change-password
const changeStudentPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const student = await Student.findById(req.student._id).select('+portalPassword');
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student account not found.' });
  }

  const isMatch = await student.comparePortalPassword(currentPassword);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  }

  if (newPassword === DEFAULT_STUDENT_PASSWORD && !student.portalPassword) {
    return res.status(400).json({ success: false, message: 'Please choose a new password different from the default.' });
  }

  student.portalPassword = newPassword;
  await student.save();

  res.status(200).json({
    success: true,
    message: 'Portal password updated successfully.'
  });
});

// GET /api/student-portal/me?financialYearId=
const getStudentPortalProfile = asyncHandler(async (req, res) => {
  const { years, currentYear, enrollment, enrollments } = await resolveStudentYear(
    req.student._id,
    req.query.financialYearId
  );

  const [schoolProfile, allocation] = await Promise.all([
    SchoolProfile.findOne({ singletonKey: 'MAIN_SCHOOL' }).lean(),
    currentYear && enrollment
      ? ClassAllocation.findOne({
          financialYearId: currentYear._id,
          classId: enrollment.classId,
          sectionName: enrollment.sectionName
        }).lean()
      : Promise.resolve(null)
  ]);

  res.status(200).json({
    success: true,
    data: {
      student: req.student,
      schoolProfile: schoolProfile || {},
      financialYears: years,
      currentYear,
      enrollment,
      enrollments,
      classTeacherName: allocation?.classTeacherName || ''
    }
  });
});

// GET /api/student-portal/academics?financialYearId=
const getStudentAcademics = asyncHandler(async (req, res) => {
  const { currentYear, enrollment } = await resolveStudentYear(
    req.student._id,
    req.query.financialYearId
  );

  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: { days: WEEK_DAYS, slots: [], entries: [], subjectTeachers: [], classTeacherName: '', holidays: [] }
    });
  }

  const [schedule, timetable, allocation, holidays] = await Promise.all([
    PeriodSchedule.findOne({ financialYearId: currentYear._id }).lean(),
    enrollment
      ? ClassTimetable.findOne({
          financialYearId: currentYear._id,
          classId: enrollment.classId,
          sectionName: enrollment.sectionName
        }).lean()
      : Promise.resolve(null),
    enrollment
      ? ClassAllocation.findOne({
          financialYearId: currentYear._id,
          classId: enrollment.classId,
          sectionName: enrollment.sectionName
        }).lean()
      : Promise.resolve(null),
    HolidayEvent.find({ financialYearId: currentYear._id }).sort({ date: 1 }).lean()
  ]);

  res.status(200).json({
    success: true,
    data: {
      days: schedule?.days || WEEK_DAYS,
      slots: schedule?.slots || [],
      entries: timetable?.entries || [],
      classTeacherName: allocation?.classTeacherName || '',
      subjectTeachers: allocation?.subjectTeachers || [],
      holidays
    }
  });
});

// GET /api/student-portal/fees?financialYearId=
const getStudentFees = asyncHandler(async (req, res) => {
  const { currentYear, enrollment } = await resolveStudentYear(
    req.student._id,
    req.query.financialYearId
  );

  if (!currentYear || !enrollment) {
    return res.status(200).json({
      success: true,
      data: { summary: null, receipts: [] }
    });
  }

  const [config, slab, receipts] = await Promise.all([
    FeeSetupConfig.findOne({ financialYearId: currentYear._id }).lean(),
    ClassFeeSlab.findOne({ financialYearId: currentYear._id, classId: enrollment.classId }).lean(),
    FeeReceipt.find({ financialYearId: currentYear._id, studentId: req.student._id })
      .sort({ paidAt: -1 })
      .lean()
  ]);

  const summary = computeStudentFeeSummary(enrollment, req.student, config, slab, receipts);

  res.status(200).json({
    success: true,
    data: { summary, receipts }
  });
});

// GET /api/student-portal/notices?page=1&limit=10&category=All
const listStudentNotices = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    status: 'Published',
    audience: { $in: ['All', 'Parents & Students'] }
  };
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }

  const [rows, total] = await Promise.all([
    Circular.find(filter).sort({ isUrgent: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Circular.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// GET /api/student-portal/grading
const getStudentGradingScales = asyncHandler(async (_req, res) => {
  const scales = await GradingScale.find().sort({ minMarks: -1 }).lean();
  res.status(200).json({ success: true, data: scales });
});

// GET /api/student-portal/leaves?financialYearId=&page=1&limit=10
const listStudentLeaves = asyncHandler(async (req, res) => {
  const { currentYear } = await resolveStudentYear(req.student._id, req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { financialYearId: currentYear._id, studentId: req.student._id };
  const [rows, total] = await Promise.all([
    StudentLeave.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    StudentLeave.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// POST /api/student-portal/leaves
const submitStudentLeave = asyncHandler(async (req, res) => {
  const { financialYearId, fromDate, toDate, leaveType, reason } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Leave applications are disabled.`
    });
  }

  const enrollment = await StudentEnrollment.findOne({
    financialYearId: fy._id,
    studentId: req.student._id
  }).lean();
  if (!enrollment) {
    return res.status(404).json({
      success: false,
      message: `You are not enrolled in FY ${fy.label}.`
    });
  }

  const leave = await StudentLeave.create({
    financialYearId: fy._id,
    studentId: req.student._id,
    classId: enrollment.classId,
    sectionName: enrollment.sectionName,
    fromDate,
    toDate,
    leaveType,
    reason
  });

  res.status(201).json({
    success: true,
    message: 'Leave application submitted for parent & class teacher review.',
    data: leave.toObject()
  });
});

const ALLOWED_STUDENT_TYPES = ['notice', 'fee', 'leave', 'holiday', 'homework', 'exam', 'attendance'];

async function buildStudentNotificationItems(student) {
  const readSet = new Set(student.readNotificationIds || []);
  const activeFy = await FinancialYear.findOne({ isActive: true }).lean();
  const activeEnrollment = activeFy
    ? await StudentEnrollment.findOne({ financialYearId: activeFy._id, studentId: student._id }).lean()
    : null;

  const pushedFilter = {
    targetRoles: 'student',
    type: { $in: ALLOWED_STUDENT_TYPES },
    $or: [
      { targetStudentId: student._id },
      { targetStudentId: null, targetClassId: null },
      ...(activeEnrollment ? [{ targetStudentId: null, targetClassId: activeEnrollment.classId }] : [])
    ]
  };

  const [notices, receipts, leaves, holidays, pushedNotifications] = await Promise.all([
    Circular.find({
      status: 'Published',
      audience: { $in: ['All', 'Parents & Students'] }
    })
      .sort({ isUrgent: -1, createdAt: -1 })
      .limit(8)
      .lean(),
    activeFy
      ? FeeReceipt.find({ financialYearId: activeFy._id, studentId: student._id })
          .sort({ paidAt: -1 })
          .limit(5)
          .lean()
      : Promise.resolve([]),
    activeFy
      ? StudentLeave.find({ financialYearId: activeFy._id, studentId: student._id })
          .sort({ updatedAt: -1 })
          .limit(3)
          .lean()
      : Promise.resolve([]),
    activeFy
      ? HolidayEvent.find({ financialYearId: activeFy._id }).sort({ date: 1 }).limit(5).lean()
      : Promise.resolve([]),
    Notification.find(pushedFilter).sort({ createdAt: -1 }).limit(10).lean()
  ]);

  const items = [];

  for (const p of pushedNotifications) {
    const id = `push:${p._id}`;
    const alreadyRead =
      readSet.has(id) || (p.readByIds || []).some((rid) => String(rid) === String(student._id));
    items.push({
      _id: id,
      type: p.type,
      title: p.title,
      message: p.message,
      targetTab: p.targetTab || 'home',
      createdAt: p.createdAt || new Date(),
      isRead: alreadyRead
    });
  }

  for (const n of notices) {
    const id = `notice:${n._id}`;
    items.push({
      _id: id,
      type: 'notice',
      title: n.isUrgent ? `Urgent Notice: ${n.title}` : `Circular: ${n.title}`,
      message: `${n.category} (${n.noticeDate}) — ${String(n.description || '').slice(0, 90)}`,
      targetTab: 'notices',
      createdAt: n.createdAt || new Date(),
      isRead: readSet.has(id)
    });
  }

  for (const r of receipts) {
    const id = `receipt:${r._id}`;
    items.push({
      _id: id,
      type: 'fee',
      title: `Fee Receipt ${r.receiptNo}`,
      message: `Paid ₹${Number(r.netPaid || 0).toLocaleString('en-IN')} via ${r.paymentMode} (${(r.periodLabels || []).join(', ')}).`,
      targetTab: 'fees',
      createdAt: r.paidAt || r.createdAt || new Date(),
      isRead: readSet.has(id)
    });
  }

  for (const l of leaves) {
    const id = `leave:${l._id}:${l.status}`;
    items.push({
      _id: id,
      type: 'leave',
      title: `Leave Request (${l.status})`,
      message: `${l.fromDate} to ${l.toDate} — ${l.leaveType}`,
      targetTab: 'leave',
      createdAt: l.updatedAt || l.createdAt || new Date(),
      isRead: readSet.has(id)
    });
  }

  for (const h of holidays) {
    const id = `holiday:${h._id}`;
    items.push({
      _id: id,
      type: 'holiday',
      title: `Holiday: ${h.title}`,
      message: `${h.date} • ${h.type} (${h.wings})`,
      targetTab: 'timetable',
      createdAt: h.createdAt || new Date(),
      isRead: readSet.has(id)
    });
  }

  const allowedSet = new Set(ALLOWED_STUDENT_TYPES);
  const studentOnlyItems = items.filter((it) => allowedSet.has(it.type));
  studentOnlyItems.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return studentOnlyItems.slice(0, 20);
}

// GET /api/student-portal/notifications
const listStudentNotifications = asyncHandler(async (req, res) => {
  const items = await buildStudentNotificationItems(req.student);
  const unreadCount = items.filter((i) => !i.isRead).length;

  res.status(200).json({
    success: true,
    data: items,
    unreadCount
  });
});

// PATCH /api/student-portal/notifications/:id/read
const markStudentNotificationRead = asyncHandler(async (req, res) => {
  const notifId = decodeURIComponent(req.params.id || '').trim();
  if (notifId) {
    await Student.updateOne(
      { _id: req.student._id },
      { $addToSet: { readNotificationIds: notifId } }
    );
    if (notifId.startsWith('push:')) {
      const docId = notifId.slice(5);
      await Notification.updateOne(
        { _id: docId },
        { $addToSet: { readByIds: req.student._id } }
      ).catch(() => {});
    }
  }
  res.status(200).json({ success: true, message: 'Marked as read.' });
});

// PATCH /api/student-portal/notifications/read-all
const markAllStudentNotificationsRead = asyncHandler(async (req, res) => {
  const items = await buildStudentNotificationItems(req.student);
  const ids = items.map((i) => i._id);
  if (ids.length > 0) {
    await Student.updateOne(
      { _id: req.student._id },
      { $addToSet: { readNotificationIds: { $each: ids } } }
    );
  }
  res.status(200).json({ success: true, message: 'All notifications marked as read.' });
});

module.exports = {
  studentLogin,
  changeStudentPassword,
  getStudentPortalProfile,
  getStudentAcademics,
  getStudentFees,
  listStudentNotices,
  getStudentGradingScales,
  listStudentLeaves,
  submitStudentLeave,
  listStudentNotifications,
  markStudentNotificationRead,
  markAllStudentNotificationsRead
};
