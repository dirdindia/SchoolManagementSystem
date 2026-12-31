const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { Student, DEFAULT_STUDENT_PASSWORD } = require('../../models/students/Student');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { StudentLeave } = require('../../models/students/StudentLeave');
const { FinancialYear, HolidayEvent } = require('../../models/school/FinancialYear');
const { SchoolProfile } = require('../../models/school/SchoolProfile');
const { IntegrationConfig } = require('../../models/school/WorkflowSetting');
const { PeriodSchedule, ClassTimetable, WEEK_DAYS } = require('../../models/academics/ClassTimetable');
const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { FeeSetupConfig, ClassFeeSlab } = require('../../models/finance/FeeStructure');
const { FeeReceipt } = require('../../models/finance/FeeReceipt');
const { Circular } = require('../../models/school/Circular');
const { GradingScale } = require('../../models/academics/GradingScale');
const { Notification } = require('../../models/auth/Notification');
const { StudentAttendance } = require('../../models/students/StudentAttendance');
const { Homework } = require('../../models/academics/Homework');
const { computeStudentFeeSummary, recordFeeReceipt } = require('../finance/feesPayroll.controller');
const { getStudentExamPortalBundle } = require('../academics/exam.controller');
const { asyncHandler } = require('../../utils/asyncHandler');

function signFeeOrderToken(studentId, financialYearId, periodLabels = [], orderId = '') {
  const secret = process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird';
  const payload = `${studentId}|${financialYearId}|${[...new Set(periodLabels)].join(',')}|${orderId}`;
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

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

  const paymentIntegration = await IntegrationConfig.findOne({
    category: 'Payment',
    isEnabled: true
  }).lean();
  const hasLiveRazorpay = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const gateway = {
    providerName: paymentIntegration?.name || (hasLiveRazorpay ? 'Razorpay' : 'School ERP Online Checkout'),
    mode: hasLiveRazorpay ? 'live' : 'sandbox',
    isEnabled: true
  };

  if (!currentYear || !enrollment) {
    return res.status(200).json({
      success: true,
      data: { summary: null, receipts: [], gateway }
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
    data: { summary, receipts, gateway }
  });
});

// POST /api/student-portal/fees/create-order
const createStudentFeeOrder = asyncHandler(async (req, res) => {
  const { financialYearId, periodLabels } = req.body;
  const { currentYear, enrollment } = await resolveStudentYear(req.student._id, financialYearId);
  if (!currentYear || !enrollment) {
    return res.status(404).json({ success: false, message: 'Active enrollment not found for this Financial Year.' });
  }
  if (currentYear.isLocked) {
    return res.status(403).json({ success: false, message: `FY ${currentYear.label} is locked. Online payment disabled.` });
  }

  const [config, slab, existingReceipts, paymentIntegration] = await Promise.all([
    FeeSetupConfig.findOne({ financialYearId: currentYear._id }).lean(),
    ClassFeeSlab.findOne({ financialYearId: currentYear._id, classId: enrollment.classId }).lean(),
    FeeReceipt.find({ financialYearId: currentYear._id, studentId: req.student._id }).lean(),
    IntegrationConfig.findOne({ category: 'Payment', isEnabled: true }).lean()
  ]);

  const summary = computeStudentFeeSummary(enrollment, req.student, config, slab, existingReceipts);
  const uniqueSelected = [...new Set(periodLabels)];

  for (const p of uniqueSelected) {
    if (!summary.periods.includes(p)) {
      return res.status(400).json({ success: false, message: `"${p}" is not valid for ${summary.billingCycle} cycle.` });
    }
    if (summary.paidPeriods.includes(p)) {
      return res.status(409).json({ success: false, message: `"${p}" is already paid.` });
    }
  }

  const amount =
    uniqueSelected.length === summary.pendingPeriods.length
      ? summary.balanceDue
      : Math.min(summary.balanceDue, summary.installmentAmount * uniqueSelected.length);

  if (amount <= 0) {
    return res.status(400).json({ success: false, message: 'No payable balance remains for selected periods.' });
  }

  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const orderToken = signFeeOrderToken(req.student._id, currentYear._id, uniqueSelected, orderId);

  res.status(200).json({
    success: true,
    data: {
      orderId,
      orderToken,
      financialYearId: currentYear._id,
      periodLabels: uniqueSelected,
      amount,
      amountPaise: amount * 100,
      currency: 'INR',
      mode: process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET ? 'live' : 'sandbox',
      providerName: paymentIntegration?.name || 'School ERP Online Checkout'
    }
  });
});

// POST /api/student-portal/fees/verify-pay
const verifyStudentFeePayment = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    periodLabels,
    orderId,
    orderToken,
    paymentMode = 'UPI',
    paymentDetailsLabel = '',
    gatewayPaymentId = ''
  } = req.body;

  const uniqueSelected = [...new Set(periodLabels)];
  const expectedToken = signFeeOrderToken(req.student._id, financialYearId, uniqueSelected, orderId);
  const tokenBuf = Buffer.from(String(orderToken || ''));
  const expectedBuf = Buffer.from(expectedToken);
  if (tokenBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(tokenBuf, expectedBuf)) {
    return res.status(400).json({ success: false, message: 'Invalid or expired checkout order token.' });
  }

  const txRef =
    gatewayPaymentId ||
    `PAY-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const { created, student, enrollment, nextSummary, netPaid } = await recordFeeReceipt({
    financialYearId,
    studentId: req.student._id,
    periodLabels: uniqueSelected,
    paymentMode,
    paymentSource: 'Online Portal',
    gatewayOrderId: orderId,
    transactionRef: txRef,
    remarks: `Online Fee Checkout (${paymentMode}${paymentDetailsLabel ? ` • ${paymentDetailsLabel}` : ''})`,
    collectedBy: null,
    collectedByName: 'Online Fee Gateway',
    collectedByRole: 'student_portal',
    exactRemainingMatch: true
  });

  await Notification.create({
    title: `Online Fee Received: ${created.receiptNo}`,
    message: `${student.name} (${enrollment.className}-${enrollment.sectionName}) paid ₹${netPaid.toLocaleString('en-IN')} online for ${uniqueSelected.join(', ')}.`,
    type: 'fee',
    targetRoles: ['accountant', 'admin', 'super_admin'],
    link: '/fees-payroll',
    refId: `fee-online-${created._id}`
  });

  res.status(201).json({
    success: true,
    message: `Payment of ₹${netPaid.toLocaleString('en-IN')} successful! Receipt ${created.receiptNo} issued.`,
    data: {
      receipt: created.toObject(),
      summary: nextSummary
    }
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

  // Notify the section's Class Teacher (or teachers/principal if none assigned yet)
  const allocation = await ClassAllocation.findOne({
    financialYearId: fy._id,
    classId: enrollment.classId,
    sectionName: enrollment.sectionName
  })
    .populate('classTeacherId', 'user name')
    .lean();

  const classTeacherUserId = allocation?.classTeacherId?.user || null;
  await Notification.create({
    title: `Student Leave Request: ${req.student.name}`,
    message: `${req.student.name} (${enrollment.className}-${enrollment.sectionName}) requested ${leaveType} leave (${fromDate} to ${toDate}).`,
    type: 'leave',
    targetRoles: classTeacherUserId ? ['teacher', 'principal'] : ['teacher', 'principal', 'super_admin', 'admin'],
    targetUserId: classTeacherUserId,
    link: '/class-teacher',
    targetTab: 'class-teacher',
    refId: `stu-leave-${leave._id}`
  });

  res.status(201).json({
    success: true,
    message: 'Leave application submitted for parent & class teacher review.',
    data: leave.toObject()
  });
});

// DELETE /api/student-portal/leaves/:id
const cancelStudentLeave = asyncHandler(async (req, res) => {
  const leave = await StudentLeave.findOne({
    _id: req.params.id,
    studentId: req.student._id
  });
  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave request not found.' });
  }
  if (leave.status !== 'Pending') {
    return res.status(400).json({
      success: false,
      message: 'Only Pending leave requests can be cancelled.'
    });
  }

  const fy = await FinancialYear.findById(leave.financialYearId).lean();
  if (fy?.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Cannot cancel leave requests.`
    });
  }

  await leave.deleteOne();
  await Notification.deleteMany({ refId: `stu-leave-${leave._id}` });

  res.status(200).json({
    success: true,
    message: 'Pending leave request cancelled.'
  });
});

const ALLOWED_STUDENT_TYPES = ['notice', 'fee', 'leave', 'certificate', 'holiday', 'homework', 'exam', 'attendance'];
const ALLOWED_PARENT_TYPES = [...ALLOWED_STUDENT_TYPES, 'message', 'grievance'];

async function buildStudentNotificationItems(student, { portal = 'student' } = {}) {
  const readSet = new Set(student.readNotificationIds || []);
  const activeFy = await FinancialYear.findOne({ isActive: true }).lean();
  const activeEnrollment = activeFy
    ? await StudentEnrollment.findOne({ financialYearId: activeFy._id, studentId: student._id }).lean()
    : null;

  const allowedTypes = portal === 'parent' ? ALLOWED_PARENT_TYPES : ALLOWED_STUDENT_TYPES;
  const targetRoleFilter = portal === 'parent' ? { $in: ['student', 'parent'] } : 'student';

  const pushedFilter = {
    targetRoles: targetRoleFilter,
    type: { $in: allowedTypes },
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

  const allowedSet = new Set(allowedTypes);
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

// GET /api/student-portal/attendance?financialYearId=
const getStudentAttendance = asyncHandler(async (req, res) => {
  const { currentYear } = await resolveStudentYear(req.student._id, req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: { records: [], summary: { totalDays: 0, present: 0, absent: 0, late: 0, leave: 0, pct: 0 } }
    });
  }

  const docs = await StudentAttendance.find({
    financialYearId: currentYear._id,
    mode: 'daily',
    'records.studentId': req.student._id
  })
    .sort({ date: -1 })
    .limit(90)
    .lean();

  const records = [];
  let present = 0;
  let absent = 0;
  let late = 0;
  let leave = 0;

  for (const doc of docs) {
    const rec = (doc.records || []).find((r) => String(r.studentId) === String(req.student._id));
    if (!rec) continue;
    records.push({
      _id: `${doc._id}`,
      date: doc.date,
      status: rec.status,
      remarks: rec.remarks || '',
      markedByName: doc.markedByName || 'Class Teacher'
    });
    if (rec.status === 'P') present += 1;
    else if (rec.status === 'A') absent += 1;
    else if (rec.status === 'L') late += 1;
    else if (rec.status === 'LV') leave += 1;
  }

  const totalDays = records.length;
  const pct = totalDays > 0 ? Math.round(((present + late) / totalDays) * 1000) / 10 : 0;

  res.status(200).json({
    success: true,
    data: {
      records,
      summary: { totalDays, present, absent, late, leave, pct }
    }
  });
});

// GET /api/student-portal/homework?financialYearId=&page=1&limit=10
const getStudentHomework = asyncHandler(async (req, res) => {
  const { currentYear, enrollment } = await resolveStudentYear(
    req.student._id,
    req.query.financialYearId
  );
  if (!currentYear || !enrollment) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    financialYearId: currentYear._id,
    classId: enrollment.classId,
    sectionName: enrollment.sectionName
  };

  const [rows, total] = await Promise.all([
    Homework.find(filter).sort({ dueDate: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Homework.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// PUT /api/student-portal/profile
const updateStudentProfile = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.aadhaarLast4) {
    const clean = String(payload.aadhaarLast4).replace(/\s+/g, '');
    if (clean.length > 4) {
      payload.aadhaarLast4 = clean.slice(-4);
    }
  }

  const student = await Student.findById(req.student._id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student profile not found.' });
  }

  Object.assign(student, payload);
  await student.save();

  res.status(200).json({
    success: true,
    message: 'Student profile updated successfully.',
    data: student.toObject()
  });
});

// GET /api/student-portal/exams?financialYearId=
const getStudentExams = asyncHandler(async (req, res) => {
  const { currentYear, enrollment } = await resolveStudentYear(
    req.student._id,
    req.query.financialYearId
  );
  const bundle = await getStudentExamPortalBundle(req.student._id, enrollment, currentYear);
  res.status(200).json({
    success: true,
    data: bundle
  });
});

module.exports = {
  studentLogin,
  changeStudentPassword,
  updateStudentProfile,
  getStudentPortalProfile,
  getStudentAcademics,
  getStudentFees,
  createStudentFeeOrder,
  verifyStudentFeePayment,
  listStudentNotices,
  getStudentGradingScales,
  getStudentExams,
  listStudentLeaves,
  submitStudentLeave,
  cancelStudentLeave,
  listStudentNotifications,
  markStudentNotificationRead,
  markAllStudentNotificationsRead,
  getStudentAttendance,
  getStudentHomework,
  resolveStudentYear,
  buildStudentNotificationItems
};
