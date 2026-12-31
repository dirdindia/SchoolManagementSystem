const Joi = require('joi');
const {
  APPROVAL_CATEGORIES,
  WORKFLOW_EVENT_KEYS,
  INTEGRATION_CATEGORIES,
  INTEGRATION_STATUSES
} = require('../../models/school/WorkflowSetting');

const approvalRuleBodySchema = Joi.object({
  eventKey: Joi.string().valid(...WORKFLOW_EVENT_KEYS).default('CUSTOM'),
  triggerName: Joi.string().trim().min(2).max(120).required(),
  category: Joi.string().valid(...APPROVAL_CATEGORIES).default('Finance'),
  thresholdValue: Joi.number().min(0).default(0),
  level1Verifier: Joi.string().trim().max(120).allow('').default(''),
  level2Approver: Joi.string().trim().max(120).allow('').default(''),
  slaText: Joi.string().trim().max(60).allow('').default('24 Hours'),
  escalationTo: Joi.string().trim().max(80).allow('').default('Super Admin'),
  isActive: Joi.boolean().default(true)
}).custom((val, helpers) => {
  if (!String(val.level1Verifier || '').trim() && !String(val.level2Approver || '').trim()) {
    return helpers.message('Select at least one of Level 1 Verifier or Level 2 Approver.');
  }
  return val;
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
