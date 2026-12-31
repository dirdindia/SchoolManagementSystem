const { GradingScale } = require('../../models/academics/GradingScale');
const { asyncHandler } = require('../../utils/asyncHandler');

const STANDARD_CBSE_SCALES = [
  { grade: 'A1', minMarks: 91, maxMarks: 100, gradePoint: 10.0, remark: 'Outstanding • Top 1/8th', isPass: true },
  { grade: 'A2', minMarks: 81, maxMarks: 90, gradePoint: 9.0, remark: 'Excellent', isPass: true },
  { grade: 'B1', minMarks: 71, maxMarks: 80, gradePoint: 8.0, remark: 'Very Good', isPass: true },
  { grade: 'B2', minMarks: 61, maxMarks: 70, gradePoint: 7.0, remark: 'Good', isPass: true },
  { grade: 'C1', minMarks: 51, maxMarks: 60, gradePoint: 6.0, remark: 'Above Average', isPass: true },
  { grade: 'C2', minMarks: 41, maxMarks: 50, gradePoint: 5.0, remark: 'Average', isPass: true },
  { grade: 'D', minMarks: 33, maxMarks: 40, gradePoint: 4.0, remark: 'Minimum Pass Benchmark', isPass: true },
  { grade: 'E', minMarks: 0, maxMarks: 32, gradePoint: 0.0, remark: 'Needs Improvement', isPass: false }
];

// GET /api/grading
const getGradingScales = asyncHandler(async (_req, res) => {
  const scales = await GradingScale.find().sort({ minMarks: -1 }).lean();

  res.status(200).json({
    success: true,
    data: { scales }
  });
});

// POST /api/grading/scales
const createGradeRule = asyncHandler(async (req, res) => {
  const exists = await GradingScale.findOne({ grade: req.body.grade }).lean();
  if (exists) {
    return res.status(409).json({
      success: false,
      message: `Grade "${req.body.grade}" already exists.`
    });
  }

  const created = await GradingScale.create(req.body);
  res.status(201).json({
    success: true,
    message: `Added grade ${created.grade} (${created.minMarks}-${created.maxMarks}%).`,
    data: created
  });
});

// PUT /api/grading/scales/:id
const updateGradeRule = asyncHandler(async (req, res) => {
  const updated = await GradingScale.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Grade rule not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Updated grade ${updated.grade}.`,
    data: updated
  });
});

// DELETE /api/grading/scales/:id
const deleteGradeRule = asyncHandler(async (req, res) => {
  const deleted = await GradingScale.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Grade rule not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Deleted grade ${deleted.grade}.`
  });
});

// POST /api/grading/load-defaults
const loadDefaultCbsePreset = asyncHandler(async (_req, res) => {
  let addedScales = 0;
  for (const s of STANDARD_CBSE_SCALES) {
    const exists = await GradingScale.exists({ grade: s.grade });
    if (!exists) {
      await GradingScale.create(s);
      addedScales += 1;
    }
  }

  res.status(200).json({
    success: true,
    message: `Loaded ${addedScales} standard CBSE grading rules.`
  });
});

module.exports = {
  getGradingScales,
  createGradeRule,
  updateGradeRule,
  deleteGradeRule,
  loadDefaultCbsePreset
};
