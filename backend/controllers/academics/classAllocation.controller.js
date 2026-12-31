const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { SchoolClass } = require('../../models/academics/SchoolClass');
const { Subject } = require('../../models/academics/Subject');
const { StaffProfile } = require('../../models/staff/StaffProfile');
const { asyncHandler } = require('../../utils/asyncHandler');

// GET /api/classes/allocations?financialYearId=...
const getClassAllocations = asyncHandler(async (req, res) => {
  const { financialYearId } = req.query;

  const [teachers, allocations] = await Promise.all([
    StaffProfile.find({
      isActive: true,
      role: { $in: ['teacher', 'coordinator', 'principal'] }
    })
      .select('_id empCode name role subject dept')
      .sort({ name: 1 })
      .lean(),
    financialYearId
      ? ClassAllocation.find({ financialYearId }).lean()
      : Promise.resolve([])
  ]);

  res.status(200).json({
    success: true,
    data: {
      allocations,
      teachers
    }
  });
});

// PUT /api/classes/allocations
const saveClassAllocation = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    classId,
    sectionName,
    classTeacherId,
    subjectTeachers = []
  } = req.body;

  const [fy, cls] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    SchoolClass.findById(classId).select('_id name').lean()
  ]);

  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to modify teacher allocations.`
    });
  }
  if (!cls) {
    return res.status(404).json({ success: false, message: 'Class not found.' });
  }

  // Collect referenced teacherIds and subjectIds to resolve clean display names
  const teacherIds = new Set();
  if (classTeacherId) teacherIds.add(String(classTeacherId));
  const subjectIds = new Set();
  for (const row of subjectTeachers) {
    if (row.subjectId) subjectIds.add(String(row.subjectId));
    if (row.teacherId) teacherIds.add(String(row.teacherId));
  }

  const [staffRows, subjectRows] = await Promise.all([
    teacherIds.size > 0
      ? StaffProfile.find({ _id: { $in: [...teacherIds] } }).select('_id name empCode').lean()
      : Promise.resolve([]),
    subjectIds.size > 0
      ? Subject.find({ _id: { $in: [...subjectIds] } }).select('_id name code').lean()
      : Promise.resolve([])
  ]);

  const staffMap = new Map(staffRows.map((s) => [String(s._id), s]));
  const subjectMap = new Map(subjectRows.map((s) => [String(s._id), s]));

  const classTeacherDoc = classTeacherId ? staffMap.get(String(classTeacherId)) : null;

  const normalizedSubjects = subjectTeachers
    .filter((row) => subjectMap.has(String(row.subjectId)))
    .map((row) => {
      const sub = subjectMap.get(String(row.subjectId));
      const tDoc = row.teacherId ? staffMap.get(String(row.teacherId)) : null;
      return {
        subjectId: sub._id,
        subjectCode: sub.code,
        subjectName: sub.name,
        teacherId: tDoc ? tDoc._id : null,
        teacherName: tDoc ? `${tDoc.name} (${tDoc.empCode})` : '',
        periodsPerWeek: Number(row.periodsPerWeek || 0)
      };
    });

  const saved = await ClassAllocation.findOneAndUpdate(
    { financialYearId, classId, sectionName: sectionName.toUpperCase() },
    {
      $set: {
        classTeacherId: classTeacherDoc ? classTeacherDoc._id : null,
        classTeacherName: classTeacherDoc ? `${classTeacherDoc.name} (${classTeacherDoc.empCode})` : '',
        subjectTeachers: normalizedSubjects
      }
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Saved ${cls.name}-${saved.sectionName} allocation for FY ${fy.label}.`,
    data: saved
  });
});

// POST /api/classes/allocations/copy-from
const copyClassAllocations = asyncHandler(async (req, res) => {
  const { sourceFinancialYearId, targetFinancialYearId } = req.body;
  if (sourceFinancialYearId === targetFinancialYearId) {
    return res.status(400).json({
      success: false,
      message: 'Source and target Financial Years must be different.'
    });
  }

  const targetFy = await FinancialYear.findById(targetFinancialYearId).lean();
  if (!targetFy) {
    return res.status(404).json({ success: false, message: 'Target Financial Year not found.' });
  }
  if (targetFy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${targetFy.label} is locked. Unlock it first.`
    });
  }

  const [sourceRows, existingTarget] = await Promise.all([
    ClassAllocation.find({ financialYearId: sourceFinancialYearId }).lean(),
    ClassAllocation.find({ financialYearId: targetFinancialYearId }).select('classId sectionName').lean()
  ]);

  const existingKeys = new Set(
    existingTarget.map((r) => `${String(r.classId)}::${r.sectionName}`)
  );

  let copied = 0;
  for (const row of sourceRows) {
    const key = `${String(row.classId)}::${row.sectionName}`;
    if (existingKeys.has(key)) continue;

    await ClassAllocation.create({
      financialYearId: targetFinancialYearId,
      classId: row.classId,
      sectionName: row.sectionName,
      classTeacherId: row.classTeacherId,
      classTeacherName: row.classTeacherName,
      subjectTeachers: row.subjectTeachers || []
    });
    copied += 1;
  }

  res.status(200).json({
    success: true,
    message: `Copied ${copied} section allocation(s) into FY ${targetFy.label}.`
  });
});

module.exports = {
  getClassAllocations,
  saveClassAllocation,
  copyClassAllocations
};
