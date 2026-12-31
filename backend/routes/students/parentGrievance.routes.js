const express = require('express');
const {
  listGrievancesAdmin,
  reviewGrievanceAdmin
} = require('../../controllers/students/parentGrievance.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { reviewGrievanceSchema } = require('../../validations/students/parentGrievance.validation');

const router = express.Router();
const approvalRoles = authorizeRoles('super_admin', 'admin', 'principal', 'coordinator', 'reception');

router.use(protect, approvalRoles);
router.get('/', listGrievancesAdmin);
router.patch('/:id/review', validate(reviewGrievanceSchema), reviewGrievanceAdmin);

module.exports = router;
