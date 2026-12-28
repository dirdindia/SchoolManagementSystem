const { Student } = require('../models/Student');
const { StudentEnrollment } = require('../models/StudentEnrollment');
const { FinancialYear } = require('../models/FinancialYear');
const { SchoolClass } = require('../models/SchoolClass');
const { asyncHandler } = require('../utils/asyncHandler');

async function generateAdmissionNo(fyLabel = '') {
  const yearMatch = /^\d{2}(\d{2})/.exec(String(fyLabel).trim());
  const yr = yearMatch ? yearMatch[1] : String(new Date().getFullYear()).slice(-2);
  const count = await Student.countDocuments();
  let seq = 1001 + count;
  let candidate = `GIS-${yr}-${seq}`;
  while (await Student.exists({ admissionNo: candidate })) {
    seq += 1;
    candidate = `GIS-${yr}-${seq}`;
  }
  return candidate;
}

async function getNextRollNo(financialYearId, classId, sectionName) {
  const latest = await StudentEnrollment.findOne({
    financialYearId,
    classId,
    sectionName
  })
    .sort({ rollNo: -1 })
    .select('rollNo')
    .lean();

  return (latest?.rollNo || 0) + 1;
}

// GET /api/students?financialYearId=&page=1&limit=10&search=&classId=&house=&feeStatus=
const listStudents = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    search = '',
    classId = '',
    sectionName = '',
    house = '',
    feeStatus = ''
  } = req.query;

  if (!financialYearId) {
    return res.status(200).json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false },
      stats: { total: 0, feePaidCount: 0, feePendingCount: 0 }
    });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  // Build Student filter if search or house specified
  const studentFilter = {};
  if (house && house !== 'All') studentFilter.house = house;
  const rawSearch = search.trim();
  if (rawSearch) {
    const safeSearch = rawSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safeSearch, 'i');
    studentFilter.$or = [
      { name: regex },
      { admissionNo: regex },
      { guardianName: regex },
      { phone: regex },
      { apaarId: regex }
    ];
  }

  const enrollmentFilter = { financialYearId };
  if (classId && classId !== 'All') enrollmentFilter.classId = classId;
  if (sectionName && sectionName !== 'All') {
    enrollmentFilter.sectionName = String(sectionName).trim().toUpperCase();
  }
  if (feeStatus && feeStatus !== 'All') enrollmentFilter.feeStatus = feeStatus;

  if (Object.keys(studentFilter).length > 0) {
    const matchedStudentIds = await Student.find(studentFilter).distinct('_id');
    const rollCandidate = rawSearch ? Number(rawSearch.replace(/^#/, '')) : NaN;
    if (!house || house === 'All') {
      if (Number.isInteger(rollCandidate) && rollCandidate > 0) {
        enrollmentFilter.$or = [{ studentId: { $in: matchedStudentIds } }, { rollNo: rollCandidate }];
      } else {
        enrollmentFilter.studentId = { $in: matchedStudentIds };
      }
    } else {
      enrollmentFilter.studentId = { $in: matchedStudentIds };
    }
  }

  const [enrollments, total, totalInFy, paidInFy] = await Promise.all([
    StudentEnrollment.find(enrollmentFilter)
      .populate('studentId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentEnrollment.countDocuments(enrollmentFilter),
    StudentEnrollment.countDocuments({ financialYearId }),
    StudentEnrollment.countDocuments({ financialYearId, feeStatus: 'Paid' })
  ]);

  const rows = enrollments
    .filter((en) => en.studentId)
    .map((en) => ({
      _id: en.studentId._id,
      enrollmentId: en._id,
      financialYearId: en.financialYearId,
      admissionNo: en.studentId.admissionNo,
      name: en.studentId.name,
      gender: en.studentId.gender,
      dob: en.studentId.dob,
      bloodGroup: en.studentId.bloodGroup,
      apaarId: en.studentId.apaarId,
      house: en.studentId.house,
      category: en.studentId.category,
      guardianName: en.studentId.guardianName,
      phone: en.studentId.phone,
      email: en.studentId.email,
      address: en.studentId.address,
      transportMode: en.studentId.transportMode,
      transportSlabName: en.studentId.transportSlabName || '',
      studentStatus: en.studentId.status,
      classId: en.classId,
      className: en.className,
      sectionName: en.sectionName,
      rollNo: en.rollNo,
      feeStatus: en.feeStatus,
      enrollmentStatus: en.status
    }));

  const totalPages = Math.max(1, Math.ceil(total / limit));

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
      total: totalInFy,
      feePaidCount: paidInFy,
      feePendingCount: Math.max(0, totalInFy - paidInFy)
    }
  });
});

// POST /api/students
const createStudentAdmission = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    admissionNo,
    classId,
    sectionName,
    rollNo,
    feeStatus,
    ...studentFields
  } = req.body;

  const [fy, cls] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    SchoolClass.findById(classId).lean()
  ]);

  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to admit students.`
    });
  }
  if (!cls) {
    return res.status(404).json({ success: false, message: 'Selected class not found.' });
  }

  const upperSection = sectionName.toUpperCase();
  const sectionValid = (cls.sections || []).some((s) => s.name === upperSection);
  if (!sectionValid) {
    return res.status(400).json({
      success: false,
      message: `Section "${upperSection}" does not exist in ${cls.name}.`
    });
  }

  let finalAdmNo = admissionNo ? admissionNo.trim().toUpperCase() : '';
  if (finalAdmNo) {
    if (await Student.exists({ admissionNo: finalAdmNo })) {
      return res.status(409).json({
        success: false,
        message: `Admission No. "${finalAdmNo}" already exists.`
      });
    }
  } else {
    finalAdmNo = await generateAdmissionNo(fy.label);
  }

  const student = await Student.create({
    ...studentFields,
    admissionNo: finalAdmNo
  });

  const assignedRoll = rollNo || (await getNextRollNo(fy._id, cls._id, upperSection));

  const enrollment = await StudentEnrollment.create({
    financialYearId: fy._id,
    studentId: student._id,
    classId: cls._id,
    className: cls.name,
    sectionName: upperSection,
    rollNo: assignedRoll,
    feeStatus: feeStatus || 'Pending',
    status: 'Enrolled'
  });

  res.status(201).json({
    success: true,
    message: `Admitted ${student.name} (${student.admissionNo}) into ${cls.name}-${upperSection} (Roll #${assignedRoll}).`,
    data: {
      ...student.toObject(),
      enrollmentId: enrollment._id,
      classId: cls._id,
      className: cls.name,
      sectionName: upperSection,
      rollNo: assignedRoll,
      feeStatus: enrollment.feeStatus
    }
  });
});

// GET /api/students/:id
const getStudentById = asyncHandler(async (req, res) => {
  const [student, history] = await Promise.all([
    Student.findById(req.params.id).lean(),
    StudentEnrollment.find({ studentId: req.params.id })
      .populate('financialYearId', 'label isActive isLocked')
      .sort({ createdAt: -1 })
      .lean()
  ]);

  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found.' });
  }

  res.status(200).json({
    success: true,
    data: {
      student,
      enrollments: history
    }
  });
});

// PUT /api/students/:id
const updateStudent = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    classId,
    sectionName,
    rollNo,
    feeStatus,
    status,
    ...studentFields
  } = req.body;

  const [fy, cls, student] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    SchoolClass.findById(classId).lean(),
    Student.findById(req.params.id)
  ]);

  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Cannot edit student record.`
    });
  }
  if (!cls) return res.status(404).json({ success: false, message: 'Class not found.' });
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  const upperSection = sectionName.toUpperCase();
  const sectionValid = (cls.sections || []).some((s) => s.name === upperSection);
  if (!sectionValid) {
    return res.status(400).json({
      success: false,
      message: `Section "${upperSection}" does not exist in ${cls.name}.`
    });
  }

  Object.assign(student, studentFields);
  if (student.transportMode === 'Self Drop') {
    student.transportSlabName = '';
  }
  if (status) student.status = status;
  await student.save();

  const enrollment = await StudentEnrollment.findOneAndUpdate(
    { financialYearId: fy._id, studentId: student._id },
    {
      $set: {
        classId: cls._id,
        className: cls.name,
        sectionName: upperSection,
        ...(rollNo ? { rollNo } : {}),
        feeStatus
      }
    },
    { new: true, upsert: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Updated ${student.name} (${student.admissionNo}).`,
    data: {
      ...student.toObject(),
      enrollmentId: enrollment._id,
      className: enrollment.className,
      sectionName: enrollment.sectionName,
      rollNo: enrollment.rollNo,
      feeStatus: enrollment.feeStatus
    }
  });
});

// DELETE /api/students/:id?financialYearId=...
const deleteStudentEnrollment = asyncHandler(async (req, res) => {
  const { financialYearId } = req.query;
  if (!financialYearId) {
    return res.status(400).json({ success: false, message: 'financialYearId is required.' });
  }

  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Cannot remove student.`
    });
  }

  const deletedEnrollment = await StudentEnrollment.findOneAndDelete({
    financialYearId,
    studentId: req.params.id
  }).lean();

  if (!deletedEnrollment) {
    return res.status(404).json({ success: false, message: 'Student enrollment not found in this FY.' });
  }

  const remaining = await StudentEnrollment.countDocuments({ studentId: req.params.id });
  if (remaining === 0) {
    await Student.findByIdAndDelete(req.params.id);
  }

  res.status(200).json({
    success: true,
    message: `Removed student from FY ${fy.label}.`
  });
});

module.exports = {
  listStudents,
  createStudentAdmission,
  getStudentById,
  updateStudent,
  deleteStudentEnrollment
};
