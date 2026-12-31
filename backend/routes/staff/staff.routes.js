const express = require('express');
const {
  listStaff,
  createStaffAndLogin,
  updateStaffByAdmin,
  resetStaffPassword,
  getMyProfile,
  updateMyProfile
} = require('../../controllers/staff/staff.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  createStaffSchema,
  updateStaffAdminSchema,
  resetPasswordSchema,
  updateMyProfileSchema
} = require('../../validations/staff/staff.validation');

const router = express.Router();

// Self-service profile routes for ANY logged-in staff/teacher/admin
router.get('/me/profile', protect, getMyProfile);
router.put('/me/profile', protect, validate(updateMyProfileSchema), updateMyProfile);

// Admin & HR staff management routes (server-side paginated)
router.get('/', protect, authorizeRoles('super_admin', 'admin', 'hr', 'principal'), listStaff);
router.post('/', protect, authorizeRoles('super_admin', 'admin', 'hr'), validate(createStaffSchema), createStaffAndLogin);
router.put('/:id', protect, authorizeRoles('super_admin', 'admin', 'hr'), validate(updateStaffAdminSchema), updateStaffByAdmin);
router.patch('/:id/reset-password', protect, authorizeRoles('super_admin', 'admin', 'hr'), validate(resetPasswordSchema), resetStaffPassword);

module.exports = router;
