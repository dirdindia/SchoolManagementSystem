const jwt = require('jsonwebtoken');
const User = require('../../models/auth/User');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { SchoolProfile } = require('../../models/school/SchoolProfile');
const { FinancialYear, HolidayEvent } = require('../../models/school/FinancialYear');
const { SchoolClass } = require('../../models/academics/SchoolClass');
const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { PeriodSchedule, ClassTimetable, WEEK_DAYS } = require('../../models/academics/ClassTimetable');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { StudentAttendance } = require('../../models/students/StudentAttendance');
const { Homework } = require('../../models/academics/Homework');
const { StudentLeave } = require('../../models/students/StudentLeave');
const { StaffLeave } = require('../../models/staff/StaffLeave');
const { SalaryPayout } = require('../../models/finance/SalaryPayout');
const { Circular } = require('../../models/school/Circular');
const { Notification } = require('../../models/auth/Notification');
const { computeInclusiveDays, resolveHrLeaveWorkflow } = require('./staffLeave.controller');
const { asyncHandler } = require('../../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

function signStaffToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function resolveStaffContext(req, requestedFyId) {
  const [staffProfile, years] = await Promise.all([
    StaffProfile.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] }).lean(),
    FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean()
  ]);

  let currentYear = null;
  if (requestedFyId) {
    currentYear = years.find((y) => String(y._id) === String(requestedFyId)) || null;
  }
  if (!currentYear) {
    currentYear = years.find((y) => y.isActive) || years[0] || null;
  }

  return { staffProfile, years, currentYear };
}

const LEADERSHIP_ROLES = ['super_admin', 'admin', 'principal', 'coordinator'];

async function getAssignedClassSections(staffProfile, financialYearId) {
  if (!staffProfile?._id || !financialYearId) return [];
  const rows = await ClassAllocation.find({
    financialYearId,
    classTeacherId: staffProfile._id
  })
    .select('classId sectionName')
    .lean();

  return rows.map((r) => ({
    classId: String(r.classId),
    sectionName: String(r.sectionName || '').trim().toUpperCase()
  }));
}

async function buildStudentLeaveFilter(req, financialYearId, staffProfile, status = 'All') {
  const filter = { financialYearId };
  if (status && status !== 'All') filter.status = status;

  if (LEADERSHIP_ROLES.includes(req.user?.role)) {
    return filter;
  }

  const assigned = await getAssignedClassSections(staffProfile, financialYearId);
  if (assigned.length === 0) return null;

  filter.$or = assigned.map((a) => ({
    classId: a.classId,
    sectionName: a.sectionName
  }));
  return filter;
}

// POST /api/staff-portal/login  (Email OR Mobile No. OR EMP Code + Password)
const staffLogin = asyncHandler(async (req, res) => {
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

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials or password.' });
  }

  await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  const token = signStaffToken(user);

  res.status(200).json({
    success: true,
    message: `Welcome, ${user.name}!`,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      empCode: user.empCode
    }
  });
});

// GET /api/staff-portal/me?financialYearId=
const getStaffPortalMe = asyncHandler(async (req, res) => {
  const { staffProfile, years, currentYear } = await resolveStaffContext(req, req.query.financialYearId);

  const [schoolProfile, classes, allocations] = await Promise.all([
    SchoolProfile.findOne({ singletonKey: 'MAIN_SCHOOL' }).lean(),
    SchoolClass.find({ isActive: { $ne: false } }).sort({ order: 1, name: 1 }).lean(),
    currentYear
      ? ClassAllocation.find({ financialYearId: currentYear._id }).populate('classId', 'name').lean()
      : Promise.resolve([])
  ]);

  const leaveScopeFilter = currentYear
    ? await buildStudentLeaveFilter(req, currentYear._id, staffProfile, 'Pending')
    : null;
  const pendingLeavesCount = leaveScopeFilter ? await StudentLeave.countDocuments(leaveScopeFilter) : 0;

  const myProfileId = staffProfile ? String(staffProfile._id) : '';
  const classTeacherSections = [];
  const subjectAllocations = [];

  for (const al of allocations) {
    const className = al.classId?.name || 'Class';
    if (myProfileId && String(al.classTeacherId) === myProfileId) {
      classTeacherSections.push({
        classId: al.classId?._id || al.classId,
        className,
        sectionName: al.sectionName
      });
    }
    for (const st of al.subjectTeachers || []) {
      if (myProfileId && String(st.teacherId) === myProfileId) {
        subjectAllocations.push({
          classId: al.classId?._id || al.classId,
          className,
          sectionName: al.sectionName,
          subjectId: st.subjectId,
          subjectCode: st.subjectCode,
          subjectName: st.subjectName,
          periodsPerWeek: st.periodsPerWeek
        });
      }
    }
  }

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      staffProfile,
      schoolProfile: schoolProfile || {},
      financialYears: years,
      currentYear,
      classes,
      classTeacherSections,
      subjectAllocations,
      pendingLeavesCount
    }
  });
});

// GET /api/staff-portal/timetable?financialYearId=
const getStaffTimetable = asyncHandler(async (req, res) => {
  const { staffProfile, currentYear } = await resolveStaffContext(req, req.query.financialYearId);
  if (!currentYear) {
    return res.status(200).json({
      success: true,
      data: { days: WEEK_DAYS, slots: [], myPeriods: [], holidays: [] }
    });
  }

  const [schedule, timetables, holidays] = await Promise.all([
    PeriodSchedule.findOne({ financialYearId: currentYear._id }).lean(),
    ClassTimetable.find({ financialYearId: currentYear._id }).populate('classId', 'name').lean(),
    HolidayEvent.find({ financialYearId: currentYear._id }).sort({ date: 1 }).lean()
  ]);

  const myProfileId = staffProfile ? String(staffProfile._id) : '';
  const myPeriods = [];

  for (const tt of timetables) {
    const className = tt.classId?.name || 'Class';
    for (const entry of tt.entries || []) {
      if (!myProfileId || String(entry.teacherId) === myProfileId) {
        myPeriods.push({
          classId: tt.classId?._id || tt.classId,
          className,
          sectionName: tt.sectionName,
          day: entry.day,
          slotNo: entry.slotNo,
          subjectCode: entry.subjectCode,
          subjectName: entry.subjectName,
          teacherName: entry.teacherName
        });
      }
    }
  }

  res.status(200).json({
    success: true,
    data: {
      days: schedule?.days || WEEK_DAYS,
      slots: schedule?.slots || [],
      myPeriods,
      holidays
    }
  });
});

// GET /api/staff-portal/attendance?financialYearId=&date=&classId=&sectionName=&mode=daily&slotNo=0
const getClassAttendance = asyncHandler(async (req, res) => {
  const { financialYearId, date, classId, sectionName, mode = 'daily', slotNo = 0 } = req.query;
  if (!financialYearId || !classId || !sectionName || !date) {
    return res.status(200).json({
      success: true,
      data: { alreadySaved: false, records: [], summary: { P: 0, A: 0, L: 0, LV: 0, total: 0 } }
    });
  }

  const upperSec = String(sectionName).trim().toUpperCase();
  const parsedSlot = mode === 'daily' ? 0 : Number(slotNo || 1);

  const [enrollments, existingDoc, approvedLeaves] = await Promise.all([
    StudentEnrollment.find({ financialYearId, classId, sectionName: upperSec, status: 'Enrolled' })
      .populate('studentId', '_id admissionNo name house phone guardianName')
      .sort({ rollNo: 1 })
      .lean(),
    StudentAttendance.findOne({
      financialYearId,
      date,
      classId,
      sectionName: upperSec,
      mode,
      slotNo: parsedSlot
    }).lean(),
    StudentLeave.find({
      financialYearId,
      classId,
      sectionName: upperSec,
      status: 'Approved',
      fromDate: { $lte: date },
      toDate: { $gte: date }
    }).lean()
  ]);

  const savedByStudentId = new Map(
    (existingDoc?.records || []).map((r) => [String(r.studentId), r])
  );
  const leaveStudentIds = new Set(approvedLeaves.map((l) => String(l.studentId)));

  const records = enrollments
    .filter((en) => en.studentId)
    .map((en) => {
      const stu = en.studentId;
      const saved = savedByStudentId.get(String(stu._id));
      const defaultStatus = leaveStudentIds.has(String(stu._id)) ? 'LV' : 'P';
      return {
        studentId: stu._id,
        admissionNo: stu.admissionNo,
        studentName: stu.name,
        rollNo: en.rollNo,
        house: stu.house || '',
        guardianPhone: stu.phone || '',
        status: saved ? saved.status : defaultStatus,
        remarks: saved ? saved.remarks : leaveStudentIds.has(String(stu._id)) ? 'Approved Leave' : ''
      };
    });

  const summary = records.reduce(
    (acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      acc.total += 1;
      return acc;
    },
    { P: 0, A: 0, L: 0, LV: 0, total: 0 }
  );

  res.status(200).json({
    success: true,
    data: {
      alreadySaved: Boolean(existingDoc),
      markedByName: existingDoc?.markedByName || '',
      updatedAt: existingDoc?.updatedAt || null,
      records,
      summary
    }
  });
});

// POST /api/staff-portal/attendance
const saveClassAttendance = asyncHandler(async (req, res) => {
  const { financialYearId, date, classId, sectionName, mode = 'daily', slotNo = 0, subjectName = '', records } =
    req.body;

  const [fy, cls] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    SchoolClass.findById(classId).lean()
  ]);

  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to save attendance.`
    });
  }
  if (!cls) return res.status(404).json({ success: false, message: 'Class not found.' });

  const upperSec = String(sectionName).trim().toUpperCase();
  const parsedSlot = mode === 'daily' ? 0 : Number(slotNo || 1);

  const enrollments = await StudentEnrollment.find({
    financialYearId: fy._id,
    classId: cls._id,
    sectionName: upperSec
  })
    .populate('studentId', '_id admissionNo name')
    .lean();

  const enrollByStuId = new Map(
    enrollments.filter((e) => e.studentId).map((e) => [String(e.studentId._id), e])
  );

  const normalizedRecords = records.map((r) => {
    const en = enrollByStuId.get(String(r.studentId));
    return {
      studentId: r.studentId,
      admissionNo: en?.studentId?.admissionNo || '',
      studentName: en?.studentId?.name || '',
      rollNo: en?.rollNo || 1,
      status: r.status,
      remarks: r.remarks || ''
    };
  });

  const saved = await StudentAttendance.findOneAndUpdate(
    {
      financialYearId: fy._id,
      date,
      classId: cls._id,
      sectionName: upperSec,
      mode,
      slotNo: parsedSlot
    },
    {
      $set: {
        className: cls.name,
        subjectName: mode === 'daily' ? 'Daily Roll Call' : subjectName || `Period ${parsedSlot}`,
        markedBy: req.user._id,
        markedByName: req.user.name,
        records: normalizedRecords
      }
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  // Notify absent students cleanly (deduped per date/slot)
  const absentStudents = normalizedRecords.filter((r) => r.status === 'A');
  for (const ab of absentStudents) {
    const refId = `att-${fy._id}-${date}-${parsedSlot}-${ab.studentId}`;
    const exists = await Notification.exists({ refId });
    if (!exists) {
      await Notification.create({
        title: `Marked Absent (${date})`,
        message: `You were marked Absent on ${date} (${cls.name}-${upperSec}, ${saved.subjectName}).`,
        type: 'attendance',
        targetRoles: ['student'],
        targetStudentId: ab.studentId,
        targetTab: 'attendance',
        refId
      });
    }
  }

  res.status(200).json({
    success: true,
    message: `Saved attendance for ${cls.name}-${upperSec} (${date}). Absent: ${absentStudents.length}.`,
    data: saved
  });
});

// GET /api/staff-portal/homework?financialYearId=&classId=All&page=1&limit=10
const listHomework = asyncHandler(async (req, res) => {
  const { financialYearId, classId = 'All' } = req.query;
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
  if (classId && classId !== 'All') filter.classId = classId;

  const [rows, total] = await Promise.all([
    Homework.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Homework.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// POST /api/staff-portal/homework
const createHomework = asyncHandler(async (req, res) => {
  const { financialYearId, classId, sectionName, subjectName, title, description = '', dueDate } =
    req.body;

  const [fy, cls] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    SchoolClass.findById(classId).lean()
  ]);

  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to assign homework.`
    });
  }
  if (!cls) return res.status(404).json({ success: false, message: 'Class not found.' });

  const upperSec = String(sectionName).trim().toUpperCase();
  const created = await Homework.create({
    financialYearId: fy._id,
    classId: cls._id,
    className: cls.name,
    sectionName: upperSec,
    subjectName,
    title,
    description,
    dueDate,
    assignedBy: req.user._id,
    assignedByName: req.user.name
  });

  await Notification.create({
    title: `New Homework: ${subjectName}`,
    message: `"${title}" assigned for ${cls.name}-${upperSec} (Due: ${dueDate}) by ${req.user.name}.`,
    type: 'homework',
    targetRoles: ['student'],
    targetClassId: cls._id,
    targetTab: 'homework',
    refId: `hw-${created._id}`
  });

  res.status(201).json({
    success: true,
    message: `Assigned "${title}" to ${cls.name}-${upperSec}.`,
    data: created.toObject()
  });
});

// DELETE /api/staff-portal/homework/:id
const deleteHomework = asyncHandler(async (req, res) => {
  const hw = await Homework.findById(req.params.id);
  if (!hw) return res.status(404).json({ success: false, message: 'Homework not found.' });

  const fy = await FinancialYear.findById(hw.financialYearId).lean();
  if (fy?.isLocked) {
    return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });
  }

  await hw.deleteOne();
  res.status(200).json({ success: true, message: 'Homework deleted.' });
});

// GET /api/staff-portal/leaves?financialYearId=&status=All&page=1&limit=10
const listStudentLeavesForStaff = asyncHandler(async (req, res) => {
  const { financialYearId, status = 'All' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  if (!financialYearId) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const { staffProfile } = await resolveStaffContext(req, financialYearId);
  const filter = await buildStudentLeaveFilter(req, financialYearId, staffProfile, status);
  if (!filter) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page, limit, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const skip = (page - 1) * limit;
  const [rows, total] = await Promise.all([
    StudentLeave.find(filter)
      .populate('studentId', 'admissionNo name phone guardianName')
      .populate('classId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentLeave.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// PATCH /api/staff-portal/leaves/:id
const reviewStudentLeave = asyncHandler(async (req, res) => {
  const { status, remarks = '' } = req.body;
  const leave = await StudentLeave.findById(req.params.id);
  if (!leave) return res.status(404).json({ success: false, message: 'Leave request not found.' });

  if (!LEADERSHIP_ROLES.includes(req.user?.role)) {
    const { staffProfile } = await resolveStaffContext(req, leave.financialYearId);
    const assigned = await getAssignedClassSections(staffProfile, leave.financialYearId);
    const isMyClass = assigned.some(
      (a) =>
        a.classId === String(leave.classId) &&
        a.sectionName === String(leave.sectionName || '').trim().toUpperCase()
    );
    if (!isMyClass) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned Class Teacher for this section can review this leave.'
      });
    }
  }

  const fy = await FinancialYear.findById(leave.financialYearId).lean();
  if (fy?.isLocked) {
    return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });
  }

  leave.status = status;
  leave.remarks = remarks;
  await leave.save();

  await Notification.create({
    title: `Leave ${status}`,
    message: `Your ${leave.leaveType} leave (${leave.fromDate} to ${leave.toDate}) was ${status} by ${req.user.name}.${remarks ? ` Note: ${remarks}` : ''}`,
    type: 'leave',
    targetRoles: ['student'],
    targetStudentId: leave.studentId,
    targetTab: 'leave',
    refId: `leave-review-${leave._id}-${status}`
  });

  res.status(200).json({
    success: true,
    message: `Leave request marked ${status}.`,
    data: leave.toObject()
  });
});

// GET /api/staff-portal/salary?financialYearId=&page=1&limit=12
const getMySalaryPayouts = asyncHandler(async (req, res) => {
  const { staffProfile, currentYear } = await resolveStaffContext(req, req.query.financialYearId);
  if (!staffProfile || !currentYear) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 12, total: 0, totalPages: 1, hasNext: false, hasPrev: false }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  const filter = { financialYearId: currentYear._id, staffId: staffProfile._id };
  const [rows, total] = await Promise.all([
    SalaryPayout.find(filter).sort({ month: -1, paidAt: -1 }).skip(skip).limit(limit).lean(),
    SalaryPayout.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// GET /api/staff-portal/notices?page=1&limit=10
const listStaffNotices = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    status: 'Published',
    audience: { $in: ['All', 'Teachers & Staff'] }
  };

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

// POST /api/staff-portal/change-password
const changeStaffPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return res.status(404).json({ success: false, message: 'User account not found.' });
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();

  await StaffProfile.updateOne(
    { $or: [{ user: req.user._id }, { email: req.user.email }] },
    { $set: { forceReset: false, lastPasswordSetAt: new Date() } }
  );

  res.status(200).json({
    success: true,
    message: 'Panel password updated successfully.'
  });
});

// PUT /api/staff-portal/profile
const updateStaffProfile = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (payload.bankAccountNumber) {
    const cleanAcc = String(payload.bankAccountNumber).replace(/\s+/g, '');
    if (cleanAcc.length >= 4) {
      payload.bankLast4 = cleanAcc.slice(-4);
    }
  }
  if (payload.aadhaarLast4) {
    const cleanAadhaar = String(payload.aadhaarLast4).replace(/\s+/g, '');
    if (cleanAadhaar.length > 4) {
      payload.aadhaarLast4 = cleanAadhaar.slice(-4);
    }
  }

  let profile = await StaffProfile.findOne({
    $or: [{ user: req.user._id }, { email: req.user.email }]
  });

  if (!profile) {
    return res.status(404).json({
      success: false,
      message: 'Staff profile record not found for your account.'
    });
  }

  Object.assign(profile, payload);
  await profile.save();

  if (payload.name && payload.name !== req.user.name) {
    await User.updateOne({ _id: req.user._id }, { $set: { name: payload.name } });
  }

  res.status(200).json({
    success: true,
    message: 'Teacher profile updated successfully.',
    data: profile.toObject()
  });
});

// GET /api/staff-portal/my-leaves?financialYearId=&page=1&limit=10
const listMyLeaves = asyncHandler(async (req, res) => {
  const { currentYear } = await resolveStaffContext(req, req.query.financialYearId);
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

  const filter = { financialYearId: currentYear._id, userId: req.user._id };
  const [rows, total] = await Promise.all([
    StaffLeave.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    StaffLeave.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.status(200).json({
    success: true,
    data: rows,
    pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 }
  });
});

// POST /api/staff-portal/my-leaves
const submitMyLeave = asyncHandler(async (req, res) => {
  const { financialYearId, leaveType, fromDate, toDate, reason } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Leave applications are disabled.`
    });
  }

  const staffProfile = await StaffProfile.findOne({
    $or: [{ user: req.user._id }, { email: req.user.email }]
  }).lean();

  const daysCount = computeInclusiveDays(fromDate, toDate);
  const workflowMeta = await resolveHrLeaveWorkflow(daysCount);

  const leave = await StaffLeave.create({
    financialYearId: fy._id,
    staffId: staffProfile?._id || null,
    userId: req.user._id,
    empCode: staffProfile?.empCode || req.user.empCode || '',
    staffName: staffProfile?.name || req.user.name,
    role: req.user.role,
    leaveType,
    fromDate,
    toDate,
    reason,
    daysCount,
    requiresDualApproval: workflowMeta.requiresDualApproval,
    workflowRuleName: workflowMeta.workflowRuleName,
    workflowStage: workflowMeta.workflowStage,
    level1Verifier: workflowMeta.level1Verifier,
    level2Approver: workflowMeta.level2Approver,
    slaText: workflowMeta.slaText,
    escalationTo: workflowMeta.escalationTo
  });

  await Notification.create({
    title: `Staff Leave Request (${daysCount}d): ${leave.staffName}`,
    message: `${leave.staffName} (${leave.empCode || leave.role}) applied for ${leaveType} leave (${fromDate} to ${toDate} • ${daysCount} day(s)). Workflow: ${workflowMeta.workflowStage}.`,
    type: 'approval',
    targetRoles: ['super_admin', 'admin', 'principal', 'hr'],
    link: '/approvals',
    refId: `staff-leave-${leave._id}`
  });

  res.status(201).json({
    success: true,
    message: workflowMeta.requiresDualApproval
      ? `Submitted (${daysCount} days): Level 1 verification assigned to ${workflowMeta.level1Verifier}, final approval by ${workflowMeta.level2Approver}.`
      : `Your ${daysCount}-day leave application has been sent to ${workflowMeta.level2Approver || 'Principal / HR'} for review.`,
    data: leave.toObject()
  });
});

// DELETE /api/staff-portal/my-leaves/:id
const cancelMyLeave = asyncHandler(async (req, res) => {
  const leave = await StaffLeave.findOne({ _id: req.params.id, userId: req.user._id });
  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave request not found.' });
  }
  if (leave.status === 'Approved' || leave.status === 'Rejected') {
    return res.status(400).json({
      success: false,
      message: `Cannot cancel a leave request that is already ${leave.status}.`
    });
  }
  const fy = await FinancialYear.findById(leave.financialYearId).lean();
  if (fy?.isLocked) {
    return res.status(403).json({ success: false, message: `FY ${fy.label} is locked.` });
  }

  await leave.deleteOne();
  res.status(200).json({ success: true, message: 'Leave request cancelled.' });
});

module.exports = {
  staffLogin,
  getStaffPortalMe,
  getStaffTimetable,
  getClassAttendance,
  saveClassAttendance,
  listHomework,
  createHomework,
  deleteHomework,
  listStudentLeavesForStaff,
  reviewStudentLeave,
  getMySalaryPayouts,
  listStaffNotices,
  changeStaffPassword,
  updateStaffProfile,
  listMyLeaves,
  submitMyLeave,
  cancelMyLeave
};
