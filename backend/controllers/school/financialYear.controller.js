const { FinancialYear, HolidayEvent } = require('../../models/school/FinancialYear');
const { FeeSetupConfig, ClassFeeSlab } = require('../../models/finance/FeeStructure');
const { ClassAllocation } = require('../../models/academics/ClassAllocation');
const { PeriodSchedule } = require('../../models/academics/ClassTimetable');
const { ApprovalRule } = require('../../models/school/WorkflowSetting');
const { resolveAllowedRolesFromLabel } = require('./workflow.controller');
const { asyncHandler } = require('../../utils/asyncHandler');

// GET /api/financial-years
const listFinancialYears = asyncHandler(async (_req, res) => {
  const years = await FinancialYear.find().sort({ startDate: -1 }).lean();
  const activeYear = years.find((y) => y.isActive) || null;

  res.status(200).json({
    success: true,
    data: years,
    activeYear
  });
});

// POST /api/financial-years
const createFinancialYear = asyncHandler(async (req, res) => {
  const { label, startDate, endDate, workingDays, isActive, notes } = req.body;

  if (endDate <= startDate) {
    return res.status(400).json({
      success: false,
      message: 'End date must be after start date.'
    });
  }

  const existing = await FinancialYear.findOne({ label }).lean();
  if (existing) {
    return res.status(409).json({
      success: false,
      message: `Financial Year "${label}" already exists.`
    });
  }

  const totalCount = await FinancialYear.countDocuments();
  const shouldActivate = Boolean(isActive) || totalCount === 0;

  if (shouldActivate) {
    await FinancialYear.updateMany({ isActive: true }, { $set: { isActive: false } });
  }

  const created = await FinancialYear.create({
    label,
    startDate,
    endDate,
    workingDays,
    isActive: shouldActivate,
    isLocked: false,
    notes
  });

  res.status(201).json({
    success: true,
    message: `Created Financial Year ${created.label}${shouldActivate ? ' (Active)' : ''}.`,
    data: created
  });
});

// PUT /api/financial-years/:id
const updateFinancialYear = asyncHandler(async (req, res) => {
  const existing = await FinancialYear.findById(req.params.id).lean();
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (existing.isLocked) {
    return res.status(403).json({
      success: false,
      message: `Financial Year "${existing.label}" is locked. Unlock it first to edit.`
    });
  }
  if (req.body.endDate <= req.body.startDate) {
    return res.status(400).json({
      success: false,
      message: 'End date must be after start date.'
    });
  }

  const updated = await FinancialYear.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        label: req.body.label,
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        workingDays: req.body.workingDays,
        notes: req.body.notes
      }
    },
    { new: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Updated Financial Year "${updated.label}".`,
    data: updated
  });
});

// PATCH /api/financial-years/:id/activate
const activateFinancialYear = asyncHandler(async (req, res) => {
  const target = await FinancialYear.findById(req.params.id).lean();
  if (!target) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }

  await FinancialYear.updateMany({}, { $set: { isActive: false } });
  const updated = await FinancialYear.findByIdAndUpdate(
    req.params.id,
    { $set: { isActive: true } },
    { new: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `"${updated.label}" is now the Active Financial Year.`,
    data: updated
  });
});

// PATCH /api/financial-years/:id/lock
const toggleLockFinancialYear = asyncHandler(async (req, res) => {
  const target = await FinancialYear.findById(req.params.id).lean();
  if (!target) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }

  const nextLocked = !target.isLocked;
  if (target.isLocked && !nextLocked) {
    const unlockRule = await ApprovalRule.findOne({
      isActive: true,
      $or: [{ eventKey: 'BACKDATE_UNLOCK' }, { triggerName: /Back-Dated/i }]
    }).lean();
    if (unlockRule) {
      const allowedRoles = resolveAllowedRolesFromLabel(unlockRule.escalationTo || 'Super Admin');
      if (!allowedRoles.includes(req.user?.role)) {
        return res.status(403).json({
          success: false,
          message: `Workflow "${unlockRule.triggerName}" restricts unlocking closed Financial Year to ${unlockRule.escalationTo || 'Super Admin'}.`
        });
      }
    }
  }

  const updated = await FinancialYear.findByIdAndUpdate(
    req.params.id,
    { $set: { isLocked: nextLocked } },
    { new: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: `Financial Year "${updated.label}" is now ${nextLocked ? 'LOCKED (Read-Only)' : 'UNLOCKED'}.`,
    data: updated
  });
});

// DELETE /api/financial-years/:id
const deleteFinancialYear = asyncHandler(async (req, res) => {
  const target = await FinancialYear.findById(req.params.id).lean();
  if (!target) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (target.isActive) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete the currently Active Financial Year. Switch active year first.'
    });
  }
  if (target.isLocked) {
    return res.status(403).json({
      success: false,
      message: 'Cannot delete a Locked Financial Year. Unlock it first.'
    });
  }

  await HolidayEvent.deleteMany({ financialYearId: target._id });
  await FinancialYear.findByIdAndDelete(target._id);

  res.status(200).json({
    success: true,
    message: `Deleted Financial Year "${target.label}".`
  });
});

// GET /api/financial-years/:id/holidays
const listHolidays = asyncHandler(async (req, res) => {
  const filter = { financialYearId: req.params.id };
  if (req.query.type && req.query.type !== 'All') {
    filter.type = req.query.type;
  }

  const holidays = await HolidayEvent.find(filter).sort({ date: 1, createdAt: -1 }).lean();
  res.status(200).json({
    success: true,
    data: holidays
  });
});

// POST /api/financial-years/:id/holidays
const createHoliday = asyncHandler(async (req, res) => {
  const fy = await FinancialYear.findById(req.params.id).lean();
  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `Financial Year "${fy.label}" is locked. Cannot add holidays.`
    });
  }

  const created = await HolidayEvent.create({
    financialYearId: fy._id,
    date: req.body.date,
    title: req.body.title,
    type: req.body.type,
    wings: req.body.wings || 'Campus Closed',
    createdBy: req.user?._id
  });

  res.status(201).json({
    success: true,
    message: `Added "${created.title}" to FY ${fy.label} calendar.`,
    data: created
  });
});

// DELETE /api/financial-years/:id/holidays/:holidayId
const deleteHoliday = asyncHandler(async (req, res) => {
  const fy = await FinancialYear.findById(req.params.id).lean();
  if (!fy) {
    return res.status(404).json({ success: false, message: 'Financial Year not found.' });
  }
  if (fy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `Financial Year "${fy.label}" is locked. Cannot delete holidays.`
    });
  }

  const deleted = await HolidayEvent.findOneAndDelete({
    _id: req.params.holidayId,
    financialYearId: fy._id
  }).lean();

  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Holiday entry not found.' });
  }

  res.status(200).json({
    success: true,
    message: `Removed "${deleted.title}" from calendar.`
  });
});

// POST /api/financial-years/clone-setup
const cloneFinancialYearSetup = asyncHandler(async (req, res) => {
  const {
    sourceFinancialYearId,
    targetFinancialYearId,
    cloneFeeSetup = true,
    cloneClassAllocations = true,
    cloneTimetableSchedule = true,
    overwriteExisting = false
  } = req.body;

  if (String(sourceFinancialYearId) === String(targetFinancialYearId)) {
    return res.status(400).json({
      success: false,
      message: 'Source and Target Financial Year must be different.'
    });
  }

  const [sourceFy, targetFy] = await Promise.all([
    FinancialYear.findById(sourceFinancialYearId).lean(),
    FinancialYear.findById(targetFinancialYearId).lean()
  ]);

  if (!sourceFy) return res.status(404).json({ success: false, message: 'Source Financial Year not found.' });
  if (!targetFy) return res.status(404).json({ success: false, message: 'Target Financial Year not found.' });
  if (targetFy.isLocked) {
    return res.status(403).json({
      success: false,
      message: `Target FY ${targetFy.label} is locked. Unlock it first to clone setup.`
    });
  }

  let feeConfigCloned = false;
  let feeSlabsCloned = 0;
  let allocationsCloned = 0;
  let scheduleCloned = false;

  if (cloneFeeSetup) {
    const [srcConfig, srcSlabs] = await Promise.all([
      FeeSetupConfig.findOne({ financialYearId: sourceFy._id }).lean(),
      ClassFeeSlab.find({ financialYearId: sourceFy._id }).lean()
    ]);

    if (srcConfig) {
      const existingTargetCfg = await FeeSetupConfig.findOne({ financialYearId: targetFy._id }).lean();
      if (!existingTargetCfg || overwriteExisting) {
        const { _id, financialYearId, createdAt, updatedAt, ...cfgFields } = srcConfig;
        await FeeSetupConfig.findOneAndUpdate(
          { financialYearId: targetFy._id },
          { $set: { financialYearId: targetFy._id, ...cfgFields } },
          { upsert: true, new: true }
        );
        feeConfigCloned = true;
      }
    }

    for (const slab of srcSlabs) {
      const exists = await ClassFeeSlab.findOne({
        financialYearId: targetFy._id,
        classId: slab.classId
      }).lean();
      if (exists && !overwriteExisting) continue;
      const { _id, financialYearId, createdAt, updatedAt, ...slabFields } = slab;
      await ClassFeeSlab.findOneAndUpdate(
        { financialYearId: targetFy._id, classId: slab.classId },
        { $set: { financialYearId: targetFy._id, ...slabFields } },
        { upsert: true, new: true }
      );
      feeSlabsCloned += 1;
    }
  }

  if (cloneClassAllocations) {
    const srcAllocations = await ClassAllocation.find({ financialYearId: sourceFy._id }).lean();
    for (const alloc of srcAllocations) {
      const exists = await ClassAllocation.findOne({
        financialYearId: targetFy._id,
        classId: alloc.classId,
        sectionName: alloc.sectionName
      }).lean();
      if (exists && !overwriteExisting) continue;
      const { _id, financialYearId, createdAt, updatedAt, ...allocFields } = alloc;
      await ClassAllocation.findOneAndUpdate(
        { financialYearId: targetFy._id, classId: alloc.classId, sectionName: alloc.sectionName },
        { $set: { financialYearId: targetFy._id, ...allocFields } },
        { upsert: true, new: true }
      );
      allocationsCloned += 1;
    }
  }

  if (cloneTimetableSchedule) {
    const srcSchedule = await PeriodSchedule.findOne({ financialYearId: sourceFy._id }).lean();
    if (srcSchedule) {
      const exists = await PeriodSchedule.findOne({ financialYearId: targetFy._id }).lean();
      if (!exists || overwriteExisting) {
        const { _id, financialYearId, createdAt, updatedAt, ...schedFields } = srcSchedule;
        await PeriodSchedule.findOneAndUpdate(
          { financialYearId: targetFy._id },
          { $set: { financialYearId: targetFy._id, ...schedFields } },
          { upsert: true, new: true }
        );
        scheduleCloned = true;
      }
    }
  }

  res.status(200).json({
    success: true,
    message: `Cloned setup from FY ${sourceFy.label} into FY ${targetFy.label}: ${feeSlabsCloned} fee slab(s), ${allocationsCloned} class allocation(s)${
      scheduleCloned ? ', Bell Schedule' : ''
    }.`,
    data: { feeConfigCloned, feeSlabsCloned, allocationsCloned, scheduleCloned }
  });
});

module.exports = {
  listFinancialYears,
  createFinancialYear,
  updateFinancialYear,
  activateFinancialYear,
  toggleLockFinancialYear,
  deleteFinancialYear,
  listHolidays,
  createHoliday,
  deleteHoliday,
  cloneFinancialYearSetup
};
