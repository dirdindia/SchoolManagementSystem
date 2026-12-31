const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Student } = require('../../models/students/Student');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { StudentAttendance } = require('../../models/students/StudentAttendance');
const { StudentLeave } = require('../../models/students/StudentLeave');
const { Homework } = require('../../models/academics/Homework');
const { FeeSetupConfig, ClassFeeSlab } = require('../../models/finance/FeeStructure');
const { FeeReceipt } = require('../../models/finance/FeeReceipt');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { SchoolProfile } = require('../../models/school/SchoolProfile');
const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { computeStudentFeeSummary } = require('../finance/feesPayroll.controller');
const {
  resolveStudentYear,
  buildStudentNotificationItems
} = require('./studentPortal.controller');
const { asyncHandler } = require('../../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'gurukul_intl_erp_super_secret_key_2026_dird';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function normalizePhone(raw = '') {
  const digits = String(raw).replace(/[^\d]/g, '');
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

async function formatChildrenList(students = [], financialYearId = null) {
  const ids = students.map((s) => s._id);
  let targetFyId = financialYearId;
  if (!targetFyId) {
    const activeFy = await FinancialYear.findOne({ isActive: true }).lean();
    targetFyId = activeFy?._id || null;
  }
  const enrollments = targetFyId
    ? await StudentEnrollment.find({ financialYearId: targetFyId, studentId: { $in: ids } }).lean()
    : [];
  const enrollById = new Map(enrollments.map((e) => [String(e.studentId), e]));

  return students.map((s) => {
    const en = enrollById.get(String(s._id));
    return {
      _id: s._id,
      name: s.name,
      admissionNo: s.admissionNo,
      house: s.house || '',
      classLabel: en ? `${en.className}-${en.sectionName}` : 'Enrolled',
      rollNo: en?.rollNo || ''
    };
  });
}

// POST /api/parent-portal/login (Guardian Mobile No. OR Email + Parent Password)
const parentLogin = asyncHandler(async (req, res) => {
  const { identifier, password, studentId = '' } = req.body;
  const trimmed = String(identifier || '').trim();

  const query = { status: 'Active' };
  if (trimmed.includes('@')) {
    query.email = trimmed.toLowerCase();
  } else {
    const cleanPhone = normalizePhone(trimmed);
    const phoneChoices = cleanPhone ? [...new Set([trimmed, cleanPhone])] : [trimmed];
    query.$or = [
      { phone: { $in: phoneChoices } },
      { fatherPhone: { $in: phoneChoices } },
      { motherPhone: { $in: phoneChoices } }
    ];
  }

  const candidates = await Student.find(query).select('+parentPassword');
  const verified = [];
  for (const stu of candidates) {
    const ok = await stu.compareParentPassword(password);
    if (ok) verified.push(stu);
  }

  if (verified.length === 0) {
    return res.status(401).json({
      success: false,
      message: 'Invalid Guardian Mobile Number / Email or Parent Password.'
    });
  }

  const selected =
    (studentId && verified.find((s) => String(s._id) === String(studentId))) || verified[0];
  await Student.updateOne({ _id: selected._id }, { $set: { lastParentLoginAt: new Date() } });

  const guardianName =
    selected.guardianName || selected.fatherName || selected.motherName || 'Parent / Guardian';
  const childIds = verified.map((s) => String(s._id));

  const token = jwt.sign(
    {
      id: selected._id,
      role: 'parent',
      childIds,
      guardianName
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  const children = await formatChildrenList(verified);

  res.status(200).json({
    success: true,
    message: `Welcome, ${guardianName}!`,
    token,
    guardianName,
    student: {
      _id: selected._id,
      name: selected.name,
      admissionNo: selected.admissionNo,
      guardianName: selected.guardianName,
      phone: selected.phone,
      email: selected.email,
      house: selected.house
    },
    children
  });
});

// POST /api/parent-portal/change-password (Separate from Student Portal password)
const changeParentPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const activeStudent = await Student.findById(req.student._id).select('+parentPassword');
  if (!activeStudent) {
    return res.status(404).json({ success: false, message: 'Parent account not found.' });
  }

  const ok = await activeStudent.compareParentPassword(currentPassword);
  if (!ok) {
    return res.status(400).json({ success: false, message: 'Current parent password is incorrect.' });
  }

  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(newPassword, salt);
  const linkedIds = (req.parentChildren || [req.student]).map((c) => c._id);

  await Student.updateMany(
    { _id: { $in: linkedIds } },
    { $set: { parentPassword: hashed } }
  );

  res.status(200).json({
    success: true,
    message: 'Parent Portal password updated successfully (Student login password remains unchanged).'
  });
});

// GET /api/parent-portal/me?financialYearId=
const getParentPortalProfile = asyncHandler(async (req, res) => {
  const { years, currentYear, enrollment, enrollments } = await resolveStudentYear(
    req.student._id,
    req.query.financialYearId
  );

  const [schoolProfile, allocation, children] = await Promise.all([
    SchoolProfile.findOne({ singletonKey: 'MAIN_SCHOOL' }).lean(),
    currentYear && enrollment
      ? ClassAllocation.findOne({
          financialYearId: currentYear._id,
          classId: enrollment.classId,
          sectionName: enrollment.sectionName
        }).lean()
      : Promise.resolve(null),
    formatChildrenList(req.parentChildren || [req.student], currentYear?._id)
  ]);

  res.status(200).json({
    success: true,
    data: {
      guardianName: req.guardianName,
      student: req.student,
      children,
      schoolProfile: schoolProfile || {},
      financialYears: years,
      currentYear,
      enrollment,
      enrollments,
      classTeacherName: allocation?.classTeacherName || ''
    }
  });
});

// GET /api/parent-portal/family-summary?financialYearId=
const getParentFamilySummary = asyncHandler(async (req, res) => {
  const years = await FinancialYear.find().sort({ isActive: -1, startDate: -1 }).lean();
  const requestedFy = req.query.financialYearId;
  const currentYear =
    (requestedFy && years.find((y) => String(y._id) === String(requestedFy))) ||
    years.find((y) => y.isActive) ||
    years[0] ||
    null;

  const children = req.parentChildren || [req.student];
  if (!currentYear) {
    return res.status(200).json({ success: true, data: { children: [] } });
  }

  const childIds = children.map((c) => c._id);
  const [enrollments, config, slabs, receipts, leaves, attendanceDocs] = await Promise.all([
    StudentEnrollment.find({ financialYearId: currentYear._id, studentId: { $in: childIds } }).lean(),
    FeeSetupConfig.findOne({ financialYearId: currentYear._id }).lean(),
    ClassFeeSlab.find({ financialYearId: currentYear._id }).lean(),
    FeeReceipt.find({ financialYearId: currentYear._id, studentId: { $in: childIds } }).lean(),
    StudentLeave.find({ financialYearId: currentYear._id, studentId: { $in: childIds }, status: 'Pending' }).lean(),
    StudentAttendance.find({
      financialYearId: currentYear._id,
      mode: 'daily',
      'records.studentId': { $in: childIds }
    })
      .select('classId sectionName records')
      .lean()
  ]);

  const enrollByStu = new Map(enrollments.map((e) => [String(e.studentId), e]));
  const slabByClass = new Map(slabs.map((s) => [String(s.classId), s]));

  // Preload active homework counts per class-section
  const classSectionPairs = enrollments.map((e) => ({
    classId: e.classId,
    sectionName: e.sectionName
  }));
  const homeworks = classSectionPairs.length
    ? await Homework.find({ financialYearId: currentYear._id }).select('classId sectionName').lean()
    : [];

  const summaries = children.map((stu) => {
    const sid = String(stu._id);
    const en = enrollByStu.get(sid) || null;
    const slab = en ? slabByClass.get(String(en.classId)) || null : null;
    const stuReceipts = receipts.filter((r) => String(r.studentId) === sid);
    const feeSummary = en ? computeStudentFeeSummary(en, stu, config, slab, stuReceipts) : null;

    let present = 0;
    let totalDays = 0;
    for (const doc of attendanceDocs) {
      const rec = (doc.records || []).find((r) => String(r.studentId) === sid);
      if (rec) {
        totalDays += 1;
        if (rec.status === 'P' || rec.status === 'L') present += 1;
      }
    }
    const attendancePct = totalDays > 0 ? Math.round((present / totalDays) * 100) : 100;
    const pendingLeaves = leaves.filter((l) => String(l.studentId) === sid).length;
    const homeworkCount = en
      ? homeworks.filter(
          (h) =>
            String(h.classId) === String(en.classId) &&
            String(h.sectionName || '').toUpperCase() === String(en.sectionName || '').toUpperCase()
        ).length
      : 0;

    return {
      _id: stu._id,
      name: stu.name,
      admissionNo: stu.admissionNo,
      house: stu.house || '',
      classLabel: en ? `${en.className}-${en.sectionName}` : 'Unassigned',
      rollNo: en?.rollNo || '—',
      attendancePct,
      presentDays: present,
      totalDays,
      feeBalance: Number(feeSummary?.balanceDue || 0),
      feePaidTotal: Number(feeSummary?.paidTotal || 0),
      feeStatus: feeSummary?.feeStatus || (en ? 'No Slab' : 'Pending'),
      pendingLeaves,
      homeworkCount
    };
  });

  res.status(200).json({
    success: true,
    data: {
      financialYear: currentYear,
      children: summaries
    }
  });
});

// GET /api/parent-portal/notifications
const listParentNotifications = asyncHandler(async (req, res) => {
  const items = await buildStudentNotificationItems(req.student, { portal: 'parent' });
  const unreadCount = items.filter((i) => !i.isRead).length;

  res.status(200).json({
    success: true,
    data: items,
    unreadCount
  });
});

module.exports = {
  parentLogin,
  changeParentPassword,
  getParentPortalProfile,
  getParentFamilySummary,
  listParentNotifications
};
