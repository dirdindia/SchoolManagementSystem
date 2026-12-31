const Joi = require('joi');
const { SYSTEM_ROLE_KEYS } = require('../../models/auth/RolePermission');

const rolePermissionBodySchema = Joi.object({
  roleKey: Joi.string().valid(...SYSTEM_ROLE_KEYS).required(),
  roleLabel: Joi.string().trim().min(2).max(80).required(),
  scope: Joi.string().trim().max(120).allow('').default('Department Only'),
  view: Joi.boolean().default(true),
  create: Joi.boolean().default(false),
  edit: Joi.boolean().default(false),
  approve: Joi.boolean().default(false),
  exportData: Joi.boolean().default(false),
  maxWaiver: Joi.string().trim().max(60).allow('').default('₹0 (Disabled)'),
  backDateDays: Joi.string().trim().max(60).allow('').default('0 Days (Locked)'),
  piiMasked: Joi.boolean().default(true),
  notes: Joi.string().trim().max(240).allow('').default('')
});

module.exports = { rolePermissionBodySchema };
