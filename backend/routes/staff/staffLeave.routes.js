const express = require('express');
const {
  listAllStaffLeaves,
  reviewStaffLeave
} = require('../../controllers/staff/staffLeave.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { reviewStaffLeaveSchema } = require('../../validations/staff/staffLeave.validation');

const router = express.Router();
const approvalRoles = authorizeRoles('super_admin', 'admin', 'principal', 'hr', 'coordinator');

router.use(protect, approvalRoles);
router.get('/', listAllStaffLeaves);
router.patch('/:id/review', validate(reviewStaffLeaveSchema), reviewStaffLeave);

module.exports = router;
