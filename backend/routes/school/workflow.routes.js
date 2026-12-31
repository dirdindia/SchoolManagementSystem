const express = require('express');
const {
  getWorkflowSettings,
  createApprovalRule,
  updateApprovalRule,
  deleteApprovalRule,
  upsertIntegrationConfig,
  updateIntegrationConfig,
  deleteIntegrationConfig,
  loadWorkflowDefaults
} = require('../../controllers/school/workflow.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  approvalRuleBodySchema,
  integrationConfigBodySchema
} = require('../../validations/school/workflow.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal');

router.get('/', protect, adminRoles, getWorkflowSettings);
router.post('/load-defaults', protect, adminRoles, loadWorkflowDefaults);

router.post('/rules', protect, adminRoles, validate(approvalRuleBodySchema), createApprovalRule);
router.put('/rules/:id', protect, adminRoles, validate(approvalRuleBodySchema), updateApprovalRule);
router.delete('/rules/:id', protect, adminRoles, deleteApprovalRule);

router.post('/integrations', protect, adminRoles, validate(integrationConfigBodySchema), upsertIntegrationConfig);
router.put('/integrations/:id', protect, adminRoles, validate(integrationConfigBodySchema), updateIntegrationConfig);
router.delete('/integrations/:id', protect, adminRoles, deleteIntegrationConfig);

module.exports = router;
