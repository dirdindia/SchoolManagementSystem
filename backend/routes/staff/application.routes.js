const express = require('express');
const {
  submitApplication,
  trackApplication,
  getApplications,
  updateApplicationStage,
  approveAndProvisionUser
} = require('../../controllers/staff/application.controller');
const { validate } = require('../../middleware/validate.middleware');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const {
  submitApplicationSchema,
  trackApplicationSchema,
  updateStageSchema,
  approveApplicationSchema
} = require('../../validations/staff/application.validation');

const router = express.Router();

// Public Landing Page candidate submit & status tracker
router.post('/', validate(submitApplicationSchema), submitApplication);
router.post('/track', validate(trackApplicationSchema), trackApplication);

// Protected Admin & HR recruitment review pipeline
router.get('/', protect, authorizeRoles('super_admin', 'admin', 'hr', 'principal'), getApplications);
router.patch(
  '/:id/stage',
  protect,
  authorizeRoles('super_admin', 'admin', 'hr', 'principal'),
  validate(updateStageSchema),
  updateApplicationStage
);
router.post(
  '/:id/approve',
  protect,
  authorizeRoles('super_admin', 'admin', 'hr'),
  validate(approveApplicationSchema),
  approveAndProvisionUser
);

module.exports = router;
