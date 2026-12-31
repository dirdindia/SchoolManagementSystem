const { JobOpening } = require('../../models/staff/JobOpening');
const { DEFAULT_OPENINGS, seedJobOpenings } = require('../../utils/seedOpenings');
const { asyncHandler } = require('../../utils/asyncHandler');

const ROLE_ORDER = DEFAULT_OPENINGS.map((o) => o.role);

function sortByRoleCatalog(list) {
  return [...list].sort(
    (a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role)
  );
}

// Public endpoint for Landing Page (/careers): returns ONLY active openings with >= 1 post
const getPublicOpenings = asyncHandler(async (_req, res) => {
  await seedJobOpenings();
  const active = await JobOpening.find({
    isOpen: true,
    openingsCount: { $gt: 0 }
  }).lean();

  res.status(200).json({
    success: true,
    count: active.length,
    data: sortByRoleCatalog(active)
  });
});

// Admin endpoint: returns all 13 role tracks with current Opening ON/OFF & post counts
const getAllOpenings = asyncHandler(async (_req, res) => {
  await seedJobOpenings();
  const all = await JobOpening.find().lean();

  res.status(200).json({
    success: true,
    count: all.length,
    data: sortByRoleCatalog(all)
  });
});

// Admin endpoint: toggle opening status or update post count / job specs for a role
const updateOpening = asyncHandler(async (req, res) => {
  await seedJobOpenings();
  const { role } = req.params;
  const existing = await JobOpening.findOne({ role });

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Job opening role "${role}" not found.`
    });
  }

  const updates = { ...req.body, updatedBy: req.user._id };

  // Keep isOpen and openingsCount strictly consistent
  if (typeof updates.openingsCount === 'number' && typeof updates.isOpen !== 'boolean') {
    updates.isOpen = updates.openingsCount > 0;
  } else if (updates.isOpen === false) {
    updates.openingsCount = 0;
  } else if (updates.isOpen === true && (updates.openingsCount ?? existing.openingsCount) === 0) {
    updates.openingsCount = 1;
  }

  const updated = await JobOpening.findOneAndUpdate(
    { role },
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: updated.isOpen
      ? `${updated.shortTitle} opening active (${updated.openingsCount} post${updated.openingsCount === 1 ? '' : 's'}).`
      : `${updated.shortTitle} opening closed.`,
    data: updated
  });
});

module.exports = {
  getPublicOpenings,
  getAllOpenings,
  updateOpening
};
