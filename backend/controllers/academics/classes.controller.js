const mongoose = require('mongoose');
const { SchoolClass } = require('../../models/academics/SchoolClass');
const { Subject } = require('../../models/academics/Subject');
const { AcademicMeta } = require('../../models/academics/AcademicMeta');
const { StudentEnrollment } = require('../../models/students/StudentEnrollment');
const { seedClasses } = require('../../utils/seedClasses');
const { asyncHandler } = require('../../utils/asyncHandler');

// Helper: compute wing summaries from live classes (and optional FY enrollments map)
function buildWingSummary(classes, enrollmentCountByClassId = null) {
  const wingOrder = ['Pre-Primary', 'Primary', 'Middle', 'Secondary', 'Senior Secondary'];
  return wingOrder.map((wingName) => {
    const wingClasses = classes.filter((c) => c.wing === wingName && c.isActive !== false);
    let strength = 0;
    let capacity = 0;
    let sectionCount = 0;

    for (const cls of wingClasses) {
      if (enrollmentCountByClassId) {
        strength += Number(enrollmentCountByClassId.get(String(cls._id)) || 0);
      }
      for (const sec of cls.sections || []) {
        if (!enrollmentCountByClassId) {
          strength += Number(sec.strength || 0);
        }
        capacity += Number(sec.capacity || 0);
        sectionCount += 1;
      }
    }

    const pct = capacity > 0 ? Math.min(100, Math.round((strength / capacity) * 100)) : 0;
    return {
      wing: wingName,
      classCount: wingClasses.length,
      sectionCount,
      strength,
      capacity,
      pct
    };
  });
}

// Public GET /api/classes (Admin Panel + Landing Page)
const getAcademicOverview = asyncHandler(async (req, res) => {
  await seedClasses();

  const { financialYearId } = req.query;
  const hasValidFy = financialYearId && mongoose.Types.ObjectId.isValid(financialYearId);

  const [classes, subjects, meta, fyCounts] = await Promise.all([
    SchoolClass.find()
      .populate('subjects', 'code name type periodsPerWeek practicalInfo')
      .sort({ order: 1, name: 1 })
      .lean(),
    Subject.find().sort({ code: 1 }).lean(),
    AcademicMeta.findOne({ singletonKey: 'MAIN_ACADEMIC_META' }).lean(),
    hasValidFy
      ? StudentEnrollment.aggregate([
          { $match: { financialYearId: new mongoose.Types.ObjectId(financialYearId) } },
          { $group: { _id: '$classId', count: { $sum: 1 } } }
        ])
      : Promise.resolve(null)
  ]);

  const countMap = fyCounts
    ? new Map(fyCounts.map((item) => [String(item._id), item.count]))
    : null;

  const wingSummary = buildWingSummary(classes, countMap);
  const totalSections = classes.reduce((sum, c) => sum + (c.sections?.length || 0), 0);
  const totalStrength = wingSummary.reduce((sum, w) => sum + w.strength, 0);
  const totalCapacity = wingSummary.reduce((sum, w) => sum + w.capacity, 0);

  res.status(200).json({
    success: true,
    data: {
      classes,
      subjects,
      houses: meta?.houses || [],
      categories: meta?.categories || [],
      roomsSummary: meta?.roomsSummary || '',
      scheduleSummary: meta?.scheduleSummary || '',
      wingSummary,
      stats: {
        totalClasses: classes.length,
        totalSections,
        totalSubjects: subjects.length,
        totalStrength,
        totalCapacity
      }
    }
  });
});

// Admin POST /api/classes
const createSchoolClass = asyncHandler(async (req, res) => {
  const existing = await SchoolClass.findOne({
    $or: [{ name: req.body.name }, { code: req.body.code }]
  }).lean();

  if (existing) {
    return res.status(409).json({
      success: false,
      message: `Class "${req.body.name}" or code "${req.body.code}" already exists.`
    });
  }

  const created = await SchoolClass.create(req.body);
  res.status(201).json({
    success: true,
    message: `Class ${created.name} created successfully.`,
    data: created
  });
});

// Admin PUT /api/classes/:id
const updateSchoolClass = asyncHandler(async (req, res) => {
  const updated = await SchoolClass.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Class not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Updated ${updated.name} configuration.`,
    data: updated
  });
});

// Admin DELETE /api/classes/:id
const deleteSchoolClass = asyncHandler(async (req, res) => {
  const deleted = await SchoolClass.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Class not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Deleted ${deleted.name}.`
  });
});

// Admin POST /api/classes/subjects
const createSubject = asyncHandler(async (req, res) => {
  const { classIds, ...subjectData } = req.body;
  const existing = await Subject.findOne({ code: subjectData.code }).lean();
  if (existing) {
    return res.status(409).json({
      success: false,
      message: `Subject code ${subjectData.code} already exists.`
    });
  }

  const created = await Subject.create(subjectData);

  if (Array.isArray(classIds) && classIds.length > 0) {
    await SchoolClass.updateMany(
      { _id: { $in: classIds } },
      { $addToSet: { subjects: created._id } }
    );
  }

  res.status(201).json({
    success: true,
    message: `Subject ${created.name} added.`,
    data: created
  });
});

// Admin PUT /api/classes/subjects/:id
const updateSubject = asyncHandler(async (req, res) => {
  const { classIds, ...subjectData } = req.body;
  const updated = await Subject.findByIdAndUpdate(
    req.params.id,
    { $set: subjectData },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }

  if (Array.isArray(classIds)) {
    await Promise.all([
      SchoolClass.updateMany(
        { _id: { $in: classIds } },
        { $addToSet: { subjects: updated._id } }
      ),
      SchoolClass.updateMany(
        { _id: { $nin: classIds } },
        { $pull: { subjects: updated._id } }
      )
    ]);
  }

  res.status(200).json({
    success: true,
    message: `Subject ${updated.name} updated.`,
    data: updated
  });
});

// Admin DELETE /api/classes/subjects/:id
const deleteSubject = asyncHandler(async (req, res) => {
  const deleted = await Subject.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Subject not found.' });
  }

  await SchoolClass.updateMany({}, { $pull: { subjects: deleted._id } });

  res.status(200).json({
    success: true,
    message: `Deleted subject ${deleted.name}.`
  });
});

// Admin PUT /api/classes/meta
const updateAcademicMeta = asyncHandler(async (req, res) => {
  await seedClasses();

  const updated = await AcademicMeta.findOneAndUpdate(
    { singletonKey: 'MAIN_ACADEMIC_META' },
    { $set: { ...req.body, updatedBy: req.user._id } },
    { new: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: 'Houses, admission categories & schedule saved.',
    data: updated
  });
});

module.exports = {
  getAcademicOverview,
  createSchoolClass,
  updateSchoolClass,
  deleteSchoolClass,
  createSubject,
  updateSubject,
  deleteSubject,
  updateAcademicMeta
};
