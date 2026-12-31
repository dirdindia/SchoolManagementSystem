const express = require('express');
const {
  getSchoolProfile,
  updateSchoolProfile,
  resetSchoolProfile
} = require('../../controllers/school/schoolProfile.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { updateSchoolProfileSchema } = require('../../validations/school/schoolProfile.validation');

const router = express.Router();

// Public institutional profile (Landing Page + Admin)
router.get('/', getSchoolProfile);

// Admin & Principal updates
router.put(
  '/',
  protect,
  authorizeRoles('super_admin', 'admin', 'principal'),
  validate(updateSchoolProfileSchema),
  updateSchoolProfile
);

router.post(
  '/reset',
  protect,
  authorizeRoles('super_admin', 'admin'),
  resetSchoolProfile
);

module.exports = router;
