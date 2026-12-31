const { FeeSetupConfig, ClassFeeSlab } = require('../../models/finance/FeeStructure');
const { FinancialYear } = require('../../models/school/FinancialYear');
const { SchoolClass } = require('../../models/academics/SchoolClass');
const { asyncHandler } = require('../../utils/asyncHandler');

// GET /api/fees/setup?financialYearId=...
const getFeeSetup = asyncHandler(async (req, res) => {
  const { financialYearId } = req.query;
  const classes = await SchoolClass.find({ isActive: true })
    .select('_id name code wing order')
    .sort({ order: 1, name: 1 })
    .lean();

  if (!financialYearId) {
    return res.status(200).json({
      success: true,
      data: { config: null, slabs: [], classes }
    });
  }

  const [config, slabs] = await Promise.all([
    FeeSetupConfig.findOne({ financialYearId }).lean(),
    ClassFeeSlab.find({ financialYearId }).lean()
  ]);

  res.status(200).json({
    success: true,
    data: {
      config: config || {
        financialYearId,
        billingCycle: 'Quarterly',
        dueDayOfPeriod: 10,
        graceDays: 5,
        lateFeePerDay: 0,
        lateFeeFlat: 0,
        concessions: [],
        transportSlabs: []
      },
      slabs,
      classes
    }
  });
});

// PUT /api/fees/setup/config
const saveFeeSetupConfig = asyncHandler(async (req, res) => {
  const { financialYearId, ...configFields } = req.body;
  const fy = await FinancialYear.findById(financialYearId).lean();
  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to modify fee rules.`
    });
  }

  const saved = await FeeSetupConfig.findOneAndUpdate(
    { financialYearId },
    { $set: configFields },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Saved billing cycle & concession rules for FY ${fy.label}.`,
    data: saved
  });
});

// PUT /api/fees/setup/slabs (Supports saving 1 class or batch of classes in a wing)
const saveClassFeeSlabs = asyncHandler(async (req, res) => {
  const {
    financialYearId,
    classIds,
    tuitionAnnual,
    annualCharges,
    examFee,
    otherFee,
    admissionFeeOneTime,
    notes
  } = req.body;

  const [fy, targetClasses] = await Promise.all([
    FinancialYear.findById(financialYearId).lean(),
    SchoolClass.find({ _id: { $in: classIds } }).select('_id name wing').lean()
  ]);

  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Unlock it first to update fee slabs.`
    });
  }
  if (targetClasses.length === 0) {
    return res.status(404).json({ success: false, message: 'No matching classes found.' });
  }

  const totalAnnual =
    Number(tuitionAnnual || 0) +
    Number(annualCharges || 0) +
    Number(examFee || 0) +
    Number(otherFee || 0);

  const savedSlabs = [];
  for (const cls of targetClasses) {
    const doc = await ClassFeeSlab.findOneAndUpdate(
      { financialYearId, classId: cls._id },
      {
        $set: {
          className: cls.name,
          wing: cls.wing,
          tuitionAnnual: Number(tuitionAnnual || 0),
          annualCharges: Number(annualCharges || 0),
          examFee: Number(examFee || 0),
          otherFee: Number(otherFee || 0),
          admissionFeeOneTime: Number(admissionFeeOneTime || 0),
          totalAnnual,
          notes: notes || ''
        }
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    savedSlabs.push(doc);
  }

  res.status(200).json({
    success: true,
    message: `Saved fee slab for ${savedSlabs.length} class(es) in FY ${fy.label}.`,
    data: savedSlabs
  });
});

// DELETE /api/fees/setup/slabs/:slabId
const deleteClassFeeSlab = asyncHandler(async (req, res) => {
  const existing = await ClassFeeSlab.findById(req.params.slabId).lean();
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Fee slab not found.' });
  }

  const fy = await FinancialYear.findById(existing.financialYearId).lean();
  if (fy?.isLocked) {
    return res.status(403).json({
      success: false,
      message: `FY ${fy.label} is locked. Cannot delete fee slab.`
    });
  }

  await ClassFeeSlab.findByIdAndDelete(req.params.slabId);
  res.status(200).json({
    success: true,
    message: `Cleared fee slab for ${existing.className}.`
  });
});

// POST /api/fees/setup/copy-from
const copyFeeSetupFromYear = asyncHandler(async (req, res) => {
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

  const [srcConfig, srcSlabs, existingSlabs] = await Promise.all([
    FeeSetupConfig.findOne({ financialYearId: sourceFinancialYearId }).lean(),
    ClassFeeSlab.find({ financialYearId: sourceFinancialYearId }).lean(),
    ClassFeeSlab.find({ financialYearId: targetFinancialYearId }).select('classId').lean()
  ]);

  if (srcConfig) {
    const existingTargetConfig = await FeeSetupConfig.exists({ financialYearId: targetFinancialYearId });
    if (!existingTargetConfig) {
      await FeeSetupConfig.create({
        financialYearId: targetFinancialYearId,
        billingCycle: srcConfig.billingCycle,
        dueDayOfPeriod: srcConfig.dueDayOfPeriod,
        graceDays: srcConfig.graceDays,
        lateFeePerDay: srcConfig.lateFeePerDay,
        lateFeeFlat: srcConfig.lateFeeFlat,
        concessions: srcConfig.concessions || [],
        transportSlabs: srcConfig.transportSlabs || []
      });
    }
  }

  const existingClassIds = new Set(existingSlabs.map((s) => String(s.classId)));
  let copiedSlabs = 0;
  for (const slab of srcSlabs) {
    if (existingClassIds.has(String(slab.classId))) continue;
    await ClassFeeSlab.create({
      financialYearId: targetFinancialYearId,
      classId: slab.classId,
      className: slab.className,
      wing: slab.wing,
      tuitionAnnual: slab.tuitionAnnual,
      annualCharges: slab.annualCharges,
      examFee: slab.examFee,
      otherFee: slab.otherFee,
      admissionFeeOneTime: slab.admissionFeeOneTime,
      totalAnnual: slab.totalAnnual,
      notes: slab.notes
    });
    copiedSlabs += 1;
  }

  res.status(200).json({
    success: true,
    message: `Copied ${copiedSlabs} class fee slab(s) into FY ${targetFy.label}.`
  });
});

module.exports = {
  getFeeSetup,
  saveFeeSetupConfig,
  saveClassFeeSlabs,
  deleteClassFeeSlab,
  copyFeeSetupFromYear
};
