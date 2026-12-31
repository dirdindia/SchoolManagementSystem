const { SchoolProfile } = require('../../models/school/SchoolProfile');
const { DEFAULT_SCHOOL_PROFILE, seedSchoolProfile } = require('../../utils/seedSchoolProfile');
const { asyncHandler } = require('../../utils/asyncHandler');

// Public GET /api/school-profile (used by Admin Panel & Landing Page)
const getSchoolProfile = asyncHandler(async (_req, res) => {
  await seedSchoolProfile();
  const profile = await SchoolProfile.findOne({ singletonKey: 'MAIN_SCHOOL' }).lean();

  res.status(200).json({
    success: true,
    data: profile
  });
});

// Admin PUT /api/school-profile
const updateSchoolProfile = asyncHandler(async (req, res) => {
  await seedSchoolProfile();

  const updated = await SchoolProfile.findOneAndUpdate(
    { singletonKey: 'MAIN_SCHOOL' },
    {
      $set: {
        ...req.body,
        updatedBy: req.user._id
      }
    },
    { new: true, runValidators: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: 'School Profile saved and synced across Admin & Public portals.',
    data: updated
  });
});

// Admin POST /api/school-profile/reset
const resetSchoolProfile = asyncHandler(async (req, res) => {
  const resetDoc = await SchoolProfile.findOneAndUpdate(
    { singletonKey: 'MAIN_SCHOOL' },
    {
      $set: {
        ...DEFAULT_SCHOOL_PROFILE,
        updatedBy: req.user._id
      }
    },
    { new: true, upsert: true }
  ).lean();

  res.status(200).json({
    success: true,
    message: 'Restored default school profile settings.',
    data: resetDoc
  });
});

module.exports = {
  getSchoolProfile,
  updateSchoolProfile,
  resetSchoolProfile
};
