const { FinancialYear, HolidayEvent } = require('../models/FinancialYear');
const { asyncHandler } = require('../utils/asyncHandler');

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

module.exports = {
  listFinancialYears,
  createFinancialYear,
  updateFinancialYear,
  activateFinancialYear,
  toggleLockFinancialYear,
  deleteFinancialYear,
  listHolidays,
  createHoliday,
  deleteHoliday
};
