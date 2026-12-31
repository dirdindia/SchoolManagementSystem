const Joi = require('joi');
const { COMPLIANCE_CATEGORIES, COMPLIANCE_STATUSES } = require('../../models/school/ComplianceDoc');

const complianceBodySchema = Joi.object({
  title: Joi.string().trim().min(2).max(140).required(),
  category: Joi.string().valid(...COMPLIANCE_CATEGORIES).default('Fire & Safety'),
  certificateNo: Joi.string().trim().max(100).allow('').default(''),
  issuingAuthority: Joi.string().trim().max(120).allow('').default(''),
  issueDate: Joi.string().trim().max(30).allow('').default(''),
  expiryDate: Joi.string().trim().max(30).allow('').default(''),
  status: Joi.string().valid(...COMPLIANCE_STATUSES).default('Valid'),
  documentUrl: Joi.string().trim().max(400).allow('').default(''),
  notes: Joi.string().trim().max(300).allow('').default('')
});

module.exports = { complianceBodySchema };
