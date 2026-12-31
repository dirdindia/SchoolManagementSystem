const jwt = require('jsonwebtoken');
const User = require('../../models/auth/User');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { SchoolProfile } = require('../../models/school/SchoolProfile');
const { SchoolClass } = require('../../models/academics/SchoolClass');
const { Subject } = require('../../models/academics/Subject');
const { GradingScale } = require('../../models/academics/GradingScale');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { Notification } = require('../../models/auth/Notification');
const { ExamTerm, ExamSchedule, ExamMark } = require('../../models/academics/Exam');
const { asyncHandler } = require('../../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const EXAM_PANEL_ROLES = ['exam_controller', 'super_admin', 'admin', 'principal', 'coordinator'];

const FALLBACK_CBSE_SCALES = [
  { grade: 'A1', minMarks: 91, maxMarks: 100, gradePoint: 10.0, remark: 'Outstanding', isPass: true },
  { grade: 'A2', minMarks: 81, maxMarks: 90, gradePoint: 9.0, remark: 'Excellent', isPass: true },
  { grade: 'B1', minMarks: 71, maxMarks: 80, gradePoint: 8.0, remark: 'Very Good', isPass: true },
  { grade: 'B2', minMarks: 61, maxMarks: 70, gradePoint: 7.0, remark: 'Good', isPass: true },
  { grade: 'C1', minMarks: 51, maxMarks: 60, gradePoint: 6.0, remark: 'Above Average', isPass: true },
  { grade: 'C2', minMarks: 41, maxMarks: 50, gradePoint: 5.0, remark: 'Average', isPass: true },
  { grade: 'D', minMarks: 33, maxMarks: 40, gradePoint: 4.0, remark: 'Pass', isPass: true },
  { grade: 'E', minMarks: 0, maxMarks: 32, gradePoint: 0.0, remark: 'Needs Improvement', isPass: false }
];

function signExamToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function resolveFinancialYear(requestedFyId) {
  const years = await FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean();
  let selected = null;
  if (requestedFyId) {
    selected = years.find((y) => String(y._id) === String(requestedFyId)) || null;
  }
  if (!selected) {
    selected = years.find((y) => y.isActive) || years[0] || null;
  }
  return { years, selected };
}

async function loadGradingScales() {
  const dbScales = await GradingScale.find().sort({ minMarks: -1 }).lean();
  return dbScales.length > 0 ? dbScales : FALLBACK_CBSE_SCALES;
}

function computeGradeFromScales(percentage, scales = FALLBACK_CBSE_SCALES) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(percentage) || 0)));
  const matched =
    scales.find((s) => pct >= Number(s.minMarks) && pct <= Number(s.maxMarks)) ||
    scales[scales.length - 1];
  return {
    grade: matched?.grade || (pct >= 33 ? 'D' : 'E'),
    gradePoint: Number(matched?.gradePoint ?? 0),
    isPass: matched ? Boolean(matched.isPass) : pct >= 33
  };
}

function ensureUnlockedYear(year) {
  if (year?.isLocked) {
    const err = new Error(`Financial Year "${year.label}" is locked. Exam edits are read-only.`);
    err.statusCode = 403;
    throw err;
  }
}

// POST /api/exams/login
const examLogin = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const trimmed = String(identifier || '').trim();

  let user = null;
  if (trimmed.includes('@')) {
    user = await User.findOne({ email: trimmed.toLowerCase() }).select('+password');
  } else {
    const cleanDigits = trimmed.replace(/[^\d]/g, '').replace(/^91(?=\d{10}$)/, '');
    const profile = await StaffProfile.findOne({
      $or: [
        { empCode: trimmed.toUpperCase() },
        { phone: trimmed },
        ...(cleanDigits ? [{ phone: cleanDigits }] : [])
      ]
    }).lean();

    if (profile?.user) {
      user = await User.findById(profile.user).select('+password');
    } else if (profile?.email) {
      user = await User.findOne({ email: profile.email.toLowerCase() }).select('+password');
    } else {
      user = await User.findOne({ empCode: trimmed.toUpperCase() }).select('+password');
    }
  }

  if (!user || !user.isActive) {
    return res.status(401).json({ success: false, message: 'Invalid credentials or inactive account.' });
  }
  if (!EXAM_PANEL_ROLES.includes(user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access restricted: Role "${user.role}" does not have Exam Controller Desk access.`
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials or password.' });
  }

  await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  const token = signExamToken(user);

  res.status(200).json({
    success: true,
    message: `Welcome, ${user.name}!`,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      empCode: user.empCode || 'EXM-CTRL'
    }
  });
});

// GET /api/exams/bootstrap?financialYearId=
const getExamBootstrap = asyncHandler(async (req, res) => {
  const [{ years, selected }, schoolProfile, classes, subjects, gradingScales] = await Promise.all([
    resolveFinancialYear(req.query.financialYearId),
    SchoolProfile.findOne().lean(),
    SchoolClass.find().sort({ order: 1, name: 1 }).lean(),
    Subject.find({ isActive: true }).sort({ name: 1 }).lean(),
    loadGradingScales()
  ]);

  let stats = {
    termsCount: 0,
    schedulesCount: 0,
    marksCount: 0,
    publishedTerms: 0,
    openMarksTerms: 0,
    admitCardsReleasedTerms: 0
  };
  let recentTerms = [];

  if (selected?._id) {
    const [terms, schedulesCount, marksCount] = await Promise.all([
      ExamTerm.find({ financialYearId: selected._id }).sort({ startDate: 1, createdAt: -1 }).lean(),
      ExamSchedule.countDocuments({ financialYearId: selected._id }),
      ExamMark.countDocuments({ financialYearId: selected._id })
    ]);

    recentTerms = terms;
    stats = {
      termsCount: terms.length,
      schedulesCount,
      marksCount,
      publishedTerms: terms.filter((t) => t.isPublished).length,
      openMarksTerms: terms.filter((t) => t.marksEntryOpen).length,
      admitCardsReleasedTerms: terms.filter((t) => t.admitCardReleased).length
    };
  }

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      schoolProfile,
      financialYears: years,
      activeYear: selected,
      classes,
      subjects,
      gradingScales,
      terms: recentTerms,
      stats
    }
  });
});

// GET /api/exams/terms?financialYearId=&page=1&limit=15
const listExamTerms = asyncHandler(async (req, res) => {
  const { selected } = await resolveFinancialYear(req.query.financialYearId);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
  const skip = (page - 1) * limit;

  if (!selected?._id) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const filter = { financialYearId: selected._id };
  const [rows, total] = await Promise.all([
    ExamTerm.find(filter).sort({ startDate: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    ExamTerm.countDocuments(filter)
  ]);

  const termIds = rows.map((t) => t._id);
  const schedAgg = termIds.length
    ? await ExamSchedule.aggregate([
        { $match: { examTermId: { $in: termIds } } },
        { $group: { _id: '$examTermId', count: { $sum: 1 } } }
      ])
    : [];
  const schedMap = new Map(schedAgg.map((s) => [String(s._id), s.count]));

  const enriched = rows.map((t) => ({
    ...t,
    scheduleCount: schedMap.get(String(t._id)) || 0
  }));

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: enriched,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// POST /api/exams/terms
const createExamTerm = asyncHandler(async (req, res) => {
  const { selected } = await resolveFinancialYear(req.body.financialYearId);
  if (!selected) {
    return res.status(400).json({ success: false, message: 'No active Financial Year found.' });
  }
  ensureUnlockedYear(selected);

  const code = req.body.code.toUpperCase();
  const exists = await ExamTerm.findOne({ financialYearId: selected._id, code }).lean();
  if (exists) {
    return res.status(409).json({
      success: false,
      message: `Exam Term code "${code}" already exists in ${selected.label}.`
    });
  }

  const created = await ExamTerm.create({
    ...req.body,
    code,
    financialYearId: selected._id,
    createdByName: req.user?.name || 'Exam Controller'
  });

  res.status(201).json({
    success: true,
    message: `Exam term "${created.name}" created.`,
    data: created
  });
});

// PUT /api/exams/terms/:id
const updateExamTerm = asyncHandler(async (req, res) => {
  const existing = await ExamTerm.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Exam term not found.' });
  }
  const { selected } = await resolveFinancialYear(existing.financialYearId);
  ensureUnlockedYear(selected);

  const updates = { ...req.body };
  if (updates.code) updates.code = updates.code.toUpperCase();
  Object.assign(existing, updates);
  await existing.save();

  res.status(200).json({
    success: true,
    message: `Exam term "${existing.name}" updated.`,
    data: existing
  });
});

// PATCH /api/exams/terms/:id/toggle
const toggleExamTermState = asyncHandler(async (req, res) => {
  const term = await ExamTerm.findById(req.params.id);
  if (!term) {
    return res.status(404).json({ success: false, message: 'Exam term not found.' });
  }
  const { selected } = await resolveFinancialYear(term.financialYearId);
  ensureUnlockedYear(selected);

  const prevPublished = term.isPublished;
  const prevAdmit = term.admitCardReleased;

  if (typeof req.body.marksEntryOpen === 'boolean') term.marksEntryOpen = req.body.marksEntryOpen;
  if (typeof req.body.admitCardReleased === 'boolean') term.admitCardReleased = req.body.admitCardReleased;
  if (typeof req.body.requireFeeClearance === 'boolean') term.requireFeeClearance = req.body.requireFeeClearance;
  if (typeof req.body.isPublished === 'boolean') {
    term.isPublished = req.body.isPublished;
    term.publishedAt = req.body.isPublished ? new Date() : null;
  }

  await term.save();

  // Trigger live notifications when Admit Card is released or Results are published
  const notifPromises = [];
  if (!prevAdmit && term.admitCardReleased) {
    notifPromises.push(
      Notification.create({
        title: `Hall Tickets Released: ${term.name}`,
        message: `Admit cards and exam datesheet for ${term.name} (${term.code}) are now available in Student & Parent Portals.`,
        type: 'exam',
        targetRoles: ['student', 'parent', 'teacher', 'principal', 'super_admin']
      })
    );
  }
  if (!prevPublished && term.isPublished) {
    notifPromises.push(
      Notification.create({
        title: `Results Published: ${term.name}`,
        message: `Official marksheets & report cards for ${term.name} have been published by Examination Cell.`,
        type: 'exam',
        targetRoles: ['student', 'parent', 'teacher', 'principal', 'super_admin']
      })
    );
  }
  if (notifPromises.length > 0) {
    await Promise.all(notifPromises);
  }

  res.status(200).json({
    success: true,
    message: `Updated controls for "${term.name}".`,
    data: term
  });
});

// DELETE /api/exams/terms/:id
const deleteExamTerm = asyncHandler(async (req, res) => {
  const term = await ExamTerm.findById(req.params.id);
  if (!term) {
    return res.status(404).json({ success: false, message: 'Exam term not found.' });
  }
  const { selected } = await resolveFinancialYear(term.financialYearId);
  ensureUnlockedYear(selected);

  await Promise.all([
    ExamMark.deleteMany({ examTermId: term._id }),
    ExamSchedule.deleteMany({ examTermId: term._id }),
    ExamTerm.deleteOne({ _id: term._id })
  ]);

  res.status(200).json({
    success: true,
    message: `Exam term "${term.name}" and its datesheets removed.`
  });
});

// GET /api/exams/schedules?financialYearId=&examTermId=&classId=&page=1&limit=30
const listExamSchedules = asyncHandler(async (req, res) => {
  const { selected } = await resolveFinancialYear(req.query.financialYearId);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
  const skip = (page - 1) * limit;

  if (!selected?._id) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const filter = { financialYearId: selected._id };
  if (req.query.examTermId) filter.examTermId = req.query.examTermId;
  if (req.query.classId) filter.classId = req.query.classId;

  const [rows, total] = await Promise.all([
    ExamSchedule.find(filter)
      .populate('examTermId', 'name code marksEntryOpen admitCardReleased isPublished')
      .sort({ examDate: 1, startTime: 1, className: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ExamSchedule.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// POST /api/exams/schedules
const upsertExamSchedule = asyncHandler(async (req, res) => {
  const term = await ExamTerm.findById(req.body.examTermId).lean();
  if (!term) {
    return res.status(404).json({ success: false, message: 'Selected Exam Term not found.' });
  }
  const { selected } = await resolveFinancialYear(term.financialYearId);
  ensureUnlockedYear(selected);

  const [schoolClass, subject] = await Promise.all([
    SchoolClass.findById(req.body.classId).lean(),
    Subject.findById(req.body.subjectId).lean()
  ]);
  if (!schoolClass) {
    return res.status(404).json({ success: false, message: 'Class not found.' });
  }
  if (!subject) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }

  if (Number(req.body.passingMarks) > Number(req.body.maxMarks)) {
    return res.status(400).json({
      success: false,
      message: 'Passing marks cannot exceed max marks.'
    });
  }

  // Detect same-day clash for same class & different subject
  const dayStart = new Date(req.body.examDate);
  dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setUTCHours(23, 59, 59, 999);

  const clash = await ExamSchedule.findOne({
    examTermId: term._id,
    classId: schoolClass._id,
    subjectId: { $ne: subject._id },
    examDate: { $gte: dayStart, $lte: dayEnd },
    shift: req.body.shift || 'Morning'
  }).lean();

  const saved = await ExamSchedule.findOneAndUpdate(
    { examTermId: term._id, classId: schoolClass._id, subjectId: subject._id },
    {
      $set: {
        financialYearId: term.financialYearId,
        examTermId: term._id,
        classId: schoolClass._id,
        className: schoolClass.name,
        subjectId: subject._id,
        subjectCode: subject.code || '',
        subjectName: subject.name,
        examDate: req.body.examDate,
        startTime: req.body.startTime,
        endTime: req.body.endTime,
        shift: req.body.shift,
        maxMarks: req.body.maxMarks,
        passingMarks: req.body.passingMarks,
        practicalMaxMarks: req.body.practicalMaxMarks || 0,
        roomHint: req.body.roomHint || 'Main Examination Block'
      }
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: clash
      ? `Datesheet saved (Warning: ${schoolClass.name} already has ${clash.subjectName} in ${clash.shift} shift on this date).`
      : `Scheduled ${subject.name} for ${schoolClass.name}.`,
    warning: clash ? `Clash with ${clash.subjectName} (${clash.startTime}-${clash.endTime})` : null,
    data: saved
  });
});

// DELETE /api/exams/schedules/:id
const deleteExamSchedule = asyncHandler(async (req, res) => {
  const sched = await ExamSchedule.findById(req.params.id);
  if (!sched) {
    return res.status(404).json({ success: false, message: 'Datesheet entry not found.' });
  }
  const { selected } = await resolveFinancialYear(sched.financialYearId);
  ensureUnlockedYear(selected);

  await Promise.all([
    ExamMark.deleteMany({ examScheduleId: sched._id }),
    ExamSchedule.deleteOne({ _id: sched._id })
  ]);

  res.status(200).json({
    success: true,
    message: `Removed ${sched.subjectName} (${sched.className}) from datesheet.`
  });
});

// Shared helper for Marks Entry Sheet (Exam Controller + Teacher Gradebook)
async function buildMarksSheetPayload({ examScheduleId, sectionName }) {
  const schedule = await ExamSchedule.findById(examScheduleId).lean();
  if (!schedule) {
    const err = new Error('Datesheet subject entry not found.');
    err.statusCode = 404;
    throw err;
  }

  const [term, gradingScales, enrollments, existingMarks] = await Promise.all([
    ExamTerm.findById(schedule.examTermId).lean(),
    loadGradingScales(),
    StudentEnrollment.find({
      financialYearId: schedule.financialYearId,
      classId: schedule.classId,
      sectionName: String(sectionName || 'A').toUpperCase(),
      status: { $in: ['Enrolled', 'Promoted'] }
    })
      .populate('studentId', 'name admissionNo gender fatherName')
      .sort({ rollNo: 1 })
      .lean(),
    ExamMark.find({
      examScheduleId: schedule._id,
      sectionName: String(sectionName || 'A').toUpperCase()
    }).lean()
  ]);

  const markByStudent = new Map(existingMarks.map((m) => [String(m.studentId), m]));

  const rows = enrollments
    .filter((en) => en.studentId)
    .map((en) => {
      const m = markByStudent.get(String(en.studentId._id));
      return {
        studentId: en.studentId._id,
        enrollmentId: en._id,
        rollNo: en.rollNo || 1,
        admissionNo: en.studentId.admissionNo,
        studentName: en.studentId.name,
        marksObtained: m ? m.marksObtained : 0,
        practicalMarks: m ? m.practicalMarks : 0,
        graceMarks: m ? m.graceMarks : 0,
        totalMarks: m ? m.totalMarks : 0,
        isAbsent: m ? Boolean(m.isAbsent) : false,
        grade: m ? m.grade : '',
        isPass: m ? m.isPass : true,
        remarks: m ? m.remarks : '',
        moderationNote: m ? m.moderationNote : '',
        examMarkId: m ? m._id : null,
        enteredByName: m ? m.enteredByName : ''
      };
    });

  return { schedule, term, gradingScales, rows };
}

async function persistMarksSheet({ examScheduleId, sectionName, entries, user, allowOverrideClosed = false }) {
  const schedule = await ExamSchedule.findById(examScheduleId).lean();
  if (!schedule) {
    const err = new Error('Datesheet subject entry not found.');
    err.statusCode = 404;
    throw err;
  }
  const [term, fy, gradingScales, existingMarks] = await Promise.all([
    ExamTerm.findById(schedule.examTermId).lean(),
    FinancialYear.findById(schedule.financialYearId).lean(),
    loadGradingScales(),
    ExamMark.find({ examScheduleId: schedule._id }).lean()
  ]);

  ensureUnlockedYear(fy);

  if (!term?.marksEntryOpen && !allowOverrideClosed) {
    const err = new Error(`Marks entry window is LOCKED for "${term?.name || 'this term'}".`);
    err.statusCode = 403;
    throw err;
  }

  const graceByStudent = new Map(existingMarks.map((m) => [String(m.studentId), Number(m.graceMarks || 0)]));
  const cleanSection = String(sectionName || 'A').toUpperCase();
  const maxAllowedTotal = Number(schedule.maxMarks) + Number(schedule.practicalMaxMarks || 0);

  const ops = entries.map((item) => {
    const absent = Boolean(item.isAbsent);
    const theory = absent ? 0 : Math.min(Number(schedule.maxMarks), Math.max(0, Number(item.marksObtained || 0)));
    const practical = absent
      ? 0
      : Math.min(Number(schedule.practicalMaxMarks || 0), Math.max(0, Number(item.practicalMarks || 0)));
    const grace = absent ? 0 : graceByStudent.get(String(item.studentId)) || 0;
    const rawTotal = Math.min(maxAllowedTotal, theory + practical + grace);
    const pct = maxAllowedTotal > 0 ? (rawTotal / maxAllowedTotal) * 100 : 0;
    const computed = absent
      ? { grade: 'AB', gradePoint: 0, isPass: false }
      : computeGradeFromScales(pct, gradingScales);

    const passedThreshold = !absent && rawTotal >= Number(schedule.passingMarks || 33) && computed.isPass;

    return {
      updateOne: {
        filter: { examScheduleId: schedule._id, studentId: item.studentId },
        update: {
          $set: {
            financialYearId: schedule.financialYearId,
            examTermId: schedule.examTermId,
            examScheduleId: schedule._id,
            studentId: item.studentId,
            enrollmentId: item.enrollmentId,
            classId: schedule.classId,
            sectionName: cleanSection,
            subjectId: schedule.subjectId,
            subjectCode: schedule.subjectCode,
            subjectName: schedule.subjectName,
            marksObtained: theory,
            practicalMarks: practical,
            graceMarks: grace,
            totalMarks: rawTotal,
            maxMarks: maxAllowedTotal,
            isAbsent: absent,
            grade: computed.grade,
            gradePoint: computed.gradePoint,
            isPass: passedThreshold,
            remarks: String(item.remarks || '').trim(),
            enteredBy: user?._id || null,
            enteredByName: user?.name || 'Staff'
          }
        },
        upsert: true
      }
    };
  });

  if (ops.length > 0) {
    await ExamMark.bulkWrite(ops);
  }

  return { savedCount: ops.length, schedule };
}

// GET /api/exams/marks-sheet?examScheduleId=&sectionName=
const getMarksSheet = asyncHandler(async (req, res) => {
  const { examScheduleId, sectionName = 'A' } = req.query;
  if (!examScheduleId) {
    return res.status(400).json({ success: false, message: 'examScheduleId is required.' });
  }
  const data = await buildMarksSheetPayload({ examScheduleId, sectionName });
  res.status(200).json({ success: true, data });
});

// POST /api/exams/marks-sheet
const saveMarksSheet = asyncHandler(async (req, res) => {
  const result = await persistMarksSheet({
    ...req.body,
    user: req.user,
    allowOverrideClosed: true
  });
  res.status(200).json({
    success: true,
    message: `Saved marks for ${result.savedCount} students in ${result.schedule.subjectName}.`,
    data: result
  });
});

// POST /api/exams/moderation (Apply grace marks + audit note)
const applyGraceModeration = asyncHandler(async (req, res) => {
  const { examMarkIds = [], examScheduleId, studentId, graceMarks, moderationNote } = req.body;
  let marks = [];

  if (examMarkIds.length > 0) {
    marks = await ExamMark.find({ _id: { $in: examMarkIds } });
  } else if (examScheduleId && studentId) {
    marks = await ExamMark.find({ examScheduleId, studentId });
  }

  if (marks.length === 0) {
    return res.status(404).json({ success: false, message: 'No saved mark entries found to moderate.' });
  }

  const [schedule, fy, gradingScales] = await Promise.all([
    ExamSchedule.findById(marks[0].examScheduleId).lean(),
    FinancialYear.findById(marks[0].financialYearId).lean(),
    loadGradingScales()
  ]);
  ensureUnlockedYear(fy);

  const maxAllowed = Number(schedule?.maxMarks || 100) + Number(schedule?.practicalMaxMarks || 0);
  const passMarks = Number(schedule?.passingMarks || 33);

  await Promise.all(
    marks.map(async (m) => {
      if (m.isAbsent) return;
      const g = Math.max(0, Number(graceMarks || 0));
      const total = Math.min(maxAllowed, Number(m.marksObtained || 0) + Number(m.practicalMarks || 0) + g);
      const pct = maxAllowed > 0 ? (total / maxAllowed) * 100 : 0;
      const comp = computeGradeFromScales(pct, gradingScales);

      m.graceMarks = g;
      m.totalMarks = total;
      m.grade = comp.grade;
      m.gradePoint = comp.gradePoint;
      m.isPass = total >= passMarks && comp.isPass;
      m.moderatedByName = req.user?.name || 'Exam Controller';
      m.moderationNote = moderationNote;
      await m.save();
    })
  );

  res.status(200).json({
    success: true,
    message: `Applied +${graceMarks} grace mark(s) with moderation audit on ${marks.length} record(s).`
  });
});

// GET /api/exams/marks-progress?examTermId=
const getMarksProgress = asyncHandler(async (req, res) => {
  const { examTermId } = req.query;
  if (!examTermId) {
    return res.status(200).json({ success: true, data: [] });
  }

  const schedules = await ExamSchedule.find({ examTermId }).sort({ className: 1, examDate: 1 }).lean();
  if (schedules.length === 0) {
    return res.status(200).json({ success: true, data: [] });
  }

  const fyId = schedules[0].financialYearId;
  const classIds = [...new Set(schedules.map((s) => String(s.classId)))];

  const [enrollAgg, marksAgg] = await Promise.all([
    StudentEnrollment.aggregate([
      {
        $match: {
          financialYearId: fyId,
          status: { $in: ['Enrolled', 'Promoted'] }
        }
      },
      { $group: { _id: '$classId', totalStudents: { $sum: 1 } } }
    ]),
    ExamMark.aggregate([
      { $match: { examTermId: schedules[0].examTermId } },
      { $group: { _id: '$examScheduleId', enteredCount: { $sum: 1 } } }
    ])
  ]);

  const enrollMap = new Map(enrollAgg.map((e) => [String(e._id), e.totalStudents]));
  const marksMap = new Map(marksAgg.map((m) => [String(m._id), m.enteredCount]));

  const rows = schedules
    .filter((s) => classIds.includes(String(s.classId)))
    .map((s) => {
      const totalStudents = enrollMap.get(String(s.classId)) || 0;
      const enteredCount = marksMap.get(String(s._id)) || 0;
      const pct = totalStudents > 0 ? Math.min(100, Math.round((enteredCount / totalStudents) * 100)) : 0;
      return {
        ...s,
        totalStudents,
        enteredCount,
        completionPct: pct
      };
    });

  res.status(200).json({ success: true, data: rows });
});

// GET /api/exams/admit-cards?financialYearId=&examTermId=&classId=&sectionName=&page=1&limit=20
const listAdmitCards = asyncHandler(async (req, res) => {
  const { selected } = await resolveFinancialYear(req.query.financialYearId);
  const { examTermId, classId, sectionName = '' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  if (!selected?._id || !examTermId) {
    return res.status(200).json({
      success: true,
      data: { term: null, rows: [], schedulesByClass: {} },
      pagination: { page: 1, limit, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const term = await ExamTerm.findById(examTermId).lean();
  const filter = {
    financialYearId: selected._id,
    status: { $in: ['Enrolled', 'Promoted'] }
  };
  if (classId) filter.classId = classId;
  if (sectionName) filter.sectionName = String(sectionName).toUpperCase();

  const [enrollments, total, schedules] = await Promise.all([
    StudentEnrollment.find(filter)
      .populate('studentId', 'name admissionNo photoUrl fatherName motherName phone dob')
      .sort({ className: 1, sectionName: 1, rollNo: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentEnrollment.countDocuments(filter),
    ExamSchedule.find({ examTermId, ...(classId ? { classId } : {}) })
      .sort({ examDate: 1, startTime: 1 })
      .lean()
  ]);

  const schedulesByClass = schedules.reduce((acc, s) => {
    const key = String(s.classId);
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {});

  const rows = enrollments
    .filter((en) => en.studentId)
    .map((en) => {
      const feeCleared = en.feeStatus === 'Paid';
      const canIssue = term?.requireFeeClearance ? feeCleared : true;
      return {
        enrollmentId: en._id,
        studentId: en.studentId._id,
        studentName: en.studentId.name,
        admissionNo: en.studentId.admissionNo,
        photoUrl: en.studentId.photoUrl || '',
        fatherName: en.studentId.fatherName || '',
        motherName: en.studentId.motherName || '',
        dob: en.studentId.dob || null,
        classId: en.classId,
        className: en.className,
        sectionName: en.sectionName,
        rollNo: en.rollNo,
        feeStatus: en.feeStatus || 'Pending',
        feeCleared,
        eligibleForHallTicket: canIssue,
        hallTicketNo: `${term?.code || 'EXM'}-${selected.label?.slice(0, 4) || '2026'}-${en.studentId.admissionNo}`,
        examSubjects: schedulesByClass[String(en.classId)] || []
      };
    });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: { term, rows },
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// GET /api/exams/results?financialYearId=&examTermId=&classId=&sectionName=&page=1&limit=20
const listExamResults = asyncHandler(async (req, res) => {
  const { selected } = await resolveFinancialYear(req.query.financialYearId);
  const { examTermId, classId, sectionName = '' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  if (!selected?._id || !examTermId) {
    return res.status(200).json({
      success: true,
      data: { term: null, rows: [] },
      pagination: { page: 1, limit, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const [term, gradingScales] = await Promise.all([
    ExamTerm.findById(examTermId).lean(),
    loadGradingScales()
  ]);

  const filter = {
    financialYearId: selected._id,
    status: { $in: ['Enrolled', 'Promoted'] }
  };
  if (classId) filter.classId = classId;
  if (sectionName) filter.sectionName = String(sectionName).toUpperCase();

  const [enrollments, total] = await Promise.all([
    StudentEnrollment.find(filter)
      .populate('studentId', 'name admissionNo photoUrl fatherName motherName dob house')
      .sort({ className: 1, sectionName: 1, rollNo: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentEnrollment.countDocuments(filter)
  ]);

  const studentIds = enrollments.map((e) => e.studentId?._id).filter(Boolean);
  const marks = studentIds.length
    ? await ExamMark.find({ examTermId, studentId: { $in: studentIds } })
        .sort({ subjectName: 1 })
        .lean()
    : [];

  const marksByStudent = marks.reduce((acc, m) => {
    const key = String(m.studentId);
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  const rows = enrollments
    .filter((en) => en.studentId)
    .map((en) => {
      const subMarks = marksByStudent[String(en.studentId._id)] || [];
      const totalObtained = subMarks.reduce((s, m) => s + Number(m.totalMarks || 0), 0);
      const totalMax = subMarks.reduce((s, m) => s + Number(m.maxMarks || 0), 0);
      const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
      const overall = computeGradeFromScales(percentage, gradingScales);
      const failedCount = subMarks.filter((m) => !m.isPass).length;

      return {
        enrollmentId: en._id,
        studentId: en.studentId._id,
        studentName: en.studentId.name,
        admissionNo: en.studentId.admissionNo,
        fatherName: en.studentId.fatherName || '',
        motherName: en.studentId.motherName || '',
        dob: en.studentId.dob || null,
        house: en.studentId.house || '',
        photoUrl: en.studentId.photoUrl || '',
        classId: en.classId,
        className: en.className,
        sectionName: en.sectionName,
        rollNo: en.rollNo,
        subjects: subMarks,
        subjectsCount: subMarks.length,
        totalObtained,
        totalMax,
        percentage,
        overallGrade: subMarks.length > 0 ? overall.grade : '-',
        gradePoint: subMarks.length > 0 ? overall.gradePoint : 0,
        resultStatus:
          subMarks.length === 0 ? 'AWAITING MARKS' : failedCount === 0 ? 'PASS' : 'COMPARTMENT'
      };
    });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: { term, rows },
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// GET /api/exams/notifications
const listExamNotifications = asyncHandler(async (req, res) => {
  const rows = await Notification.find({
    type: { $in: ['exam', 'system', 'approval'] }
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const unreadCount = rows.filter((r) => !r.isRead).length;
  res.status(200).json({ success: true, data: rows, unreadCount });
});

// PATCH /api/exams/notifications/:id/read
const markExamNotificationRead = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id }, { $set: { isRead: true } });
  res.status(200).json({ success: true });
});

// PATCH /api/exams/notifications/read-all
const markAllExamNotificationsRead = asyncHandler(async (_req, res) => {
  await Notification.updateMany({ type: { $in: ['exam', 'system', 'approval'] }, isRead: false }, { $set: { isRead: true } });
  res.status(200).json({ success: true });
});

// -----------------------------------------------------------------------------
// Cross-Panel Helpers (Teacher Gradebook + Student/Parent Exams Bundle)
// -----------------------------------------------------------------------------

async function getTeacherGradebookData(req, res) {
  const { selected } = await resolveFinancialYear(req.query.financialYearId);
  if (!selected?._id) {
    return res.status(200).json({ success: true, data: { terms: [], schedules: [], assignedClasses: [] } });
  }

  const profile = await StaffProfile.findOne({
    $or: [{ user: req.user._id }, { email: req.user.email }]
  }).lean();

  const isLeader = ['super_admin', 'admin', 'principal', 'coordinator', 'exam_controller'].includes(req.user.role);

  let assignedClassIds = [];
  let assignedSectionPairs = [];

  if (!isLeader && profile) {
    const allocations = await ClassAllocation.find({ financialYearId: selected._id }).lean();
    allocations.forEach((alloc) => {
      const isCT = alloc.classTeacherId && String(alloc.classTeacherId) === String(profile._id);
      const teachesSubject = (alloc.subjectTeachers || []).some(
        (st) => st.teacherId && String(st.teacherId) === String(profile._id)
      );
      if (isCT || teachesSubject) {
        assignedClassIds.push(String(alloc.classId));
        assignedSectionPairs.push({
          classId: String(alloc.classId),
          className: alloc.className,
          sectionName: alloc.sectionName,
          isClassTeacher: Boolean(isCT)
        });
      }
    });
  } else {
    const allocations = await ClassAllocation.find({ financialYearId: selected._id }).lean();
    assignedSectionPairs = allocations.map((alloc) => ({
      classId: String(alloc.classId),
      className: alloc.className,
      sectionName: alloc.sectionName,
      isClassTeacher: true
    }));
  }

  const [terms, schedules, classes] = await Promise.all([
    ExamTerm.find({ financialYearId: selected._id }).sort({ startDate: 1 }).lean(),
    ExamSchedule.find({ financialYearId: selected._id }).sort({ examDate: 1, className: 1 }).lean(),
    SchoolClass.find().sort({ order: 1, name: 1 }).lean()
  ]);

  const filteredSchedules = isLeader
    ? schedules
    : assignedClassIds.length > 0
      ? schedules.filter((s) => assignedClassIds.includes(String(s.classId)))
      : schedules;

  // If examScheduleId + sectionName are specified, return full marks sheet directly
  if (req.query.examScheduleId) {
    const sheet = await buildMarksSheetPayload({
      examScheduleId: req.query.examScheduleId,
      sectionName: req.query.sectionName || 'A'
    });
    return res.status(200).json({
      success: true,
      data: {
        terms,
        schedules: filteredSchedules,
        classes,
        assignedSections: assignedSectionPairs,
        sheet
      }
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      terms,
      schedules: filteredSchedules,
      classes,
      assignedSections: assignedSectionPairs,
      sheet: null
    }
  });
}

async function saveTeacherGradebookMarks(req, res) {
  const result = await persistMarksSheet({
    ...req.body,
    user: req.user,
    allowOverrideClosed: ['super_admin', 'admin', 'principal', 'exam_controller'].includes(req.user.role)
  });
  return res.status(200).json({
    success: true,
    message: `Marks submitted for ${result.savedCount} students in ${result.schedule.subjectName}.`,
    data: result
  });
}

async function getStudentExamPortalBundle(studentId, enrollment, currentYear) {
  if (!currentYear?._id || !enrollment?._id) {
    return {
      terms: [],
      admitCards: [],
      publishedResults: [],
      gradingScales: await loadGradingScales()
    };
  }

  const [terms, schedules, marks, gradingScales] = await Promise.all([
    ExamTerm.find({ financialYearId: currentYear._id }).sort({ startDate: 1 }).lean(),
    ExamSchedule.find({ financialYearId: currentYear._id, classId: enrollment.classId })
      .sort({ examDate: 1, startTime: 1 })
      .lean(),
    ExamMark.find({ financialYearId: currentYear._id, studentId }).sort({ subjectName: 1 }).lean(),
    loadGradingScales()
  ]);

  const schedByTerm = schedules.reduce((acc, s) => {
    const k = String(s.examTermId);
    if (!acc[k]) acc[k] = [];
    acc[k].push(s);
    return acc;
  }, {});

  const marksByTerm = marks.reduce((acc, m) => {
    const k = String(m.examTermId);
    if (!acc[k]) acc[k] = [];
    acc[k].push(m);
    return acc;
  }, {});

  const admitCards = terms
    .filter((t) => t.admitCardReleased)
    .map((t) => {
      const feeCleared = enrollment.feeStatus === 'Paid';
      return {
        term: t,
        feeStatus: enrollment.feeStatus || 'Pending',
        feeCleared,
        eligibleForHallTicket: t.requireFeeClearance ? feeCleared : true,
        subjects: schedByTerm[String(t._id)] || []
      };
    });

  const publishedResults = terms
    .filter((t) => t.isPublished)
    .map((t) => {
      const subMarks = marksByTerm[String(t._id)] || [];
      const totalObtained = subMarks.reduce((sum, m) => sum + Number(m.totalMarks || 0), 0);
      const totalMax = subMarks.reduce((sum, m) => sum + Number(m.maxMarks || 0), 0);
      const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;
      const overall = computeGradeFromScales(percentage, gradingScales);
      const failedCount = subMarks.filter((m) => !m.isPass).length;
      return {
        term: t,
        subjects: subMarks,
        totalObtained,
        totalMax,
        percentage,
        overallGrade: subMarks.length > 0 ? overall.grade : '-',
        gradePoint: subMarks.length > 0 ? overall.gradePoint : 0,
        resultStatus: subMarks.length === 0 ? 'AWAITING' : failedCount === 0 ? 'PASS' : 'COMPARTMENT'
      };
    });

  const datesheets = terms.map((t) => ({
    term: t,
    subjects: schedByTerm[String(t._id)] || []
  }));

  return {
    terms,
    datesheets,
    admitCards,
    publishedResults,
    gradingScales
  };
}

module.exports = {
  examLogin,
  getExamBootstrap,
  listExamTerms,
  createExamTerm,
  updateExamTerm,
  toggleExamTermState,
  deleteExamTerm,
  listExamSchedules,
  upsertExamSchedule,
  deleteExamSchedule,
  getMarksSheet,
  saveMarksSheet,
  applyGraceModeration,
  getMarksProgress,
  listAdmitCards,
  listExamResults,
  listExamNotifications,
  markExamNotificationRead,
  markAllExamNotificationsRead,
  getTeacherGradebookData: asyncHandler(getTeacherGradebookData),
  saveTeacherGradebookMarks: asyncHandler(saveTeacherGradebookMarks),
  getStudentExamPortalBundle
};
