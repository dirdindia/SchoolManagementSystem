const Joi = require('joi');
const {
  APPROVAL_CATEGORIES,
  INTEGRATION_CATEGORIES,
  INTEGRATION_STATUSES
} = require('../models/WorkflowSetting');

const approvalRuleBodySchema = Joi.object({
  triggerName: Joi.string().trim().min(2).max(120).required(),
  category: Joi.string().valid(...APPROVAL_CATEGORIES).default('Finance'),
  level1Verifier: Joi.string().trim().min(2).max(120).required(),
  level2Approver: Joi.string().trim().min(2).max(120).required(),
  slaText: Joi.string().trim().max(60).allow('').default('24 Hours'),
  escalationTo: Joi.string().trim().max(80).allow('').default('Super Admin'),
  isActive: Joi.boolean().default(true)
});

const integrationConfigBodySchema = Joi.object({
  providerKey: Joi.string().trim().min(2).max(60).required(),
  name: Joi.string().trim().min(2).max(100).required(),
  category: Joi.string().valid(...INTEGRATION_CATEGORIES).default('Payment'),
  status: Joi.string().valid(...INTEGRATION_STATUSES).default('Not Configured'),
  endpointOrId: Joi.string().trim().max(160).allow('').default(''),
  quietHoursOrSchedule: Joi.string().trim().max(120).allow('').default(''),
  notes: Joi.string().trim().max(240).allow('').default(''),
  isEnabled: Joi.boolean().default(false)
});

module.exports = {
  approvalRuleBodySchema,
  integrationConfigBodySchema
};
