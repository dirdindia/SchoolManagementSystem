const Joi = require('joi');
const { VALID_ROLES } = require('../../models/staff/JobOpening');

const roleParamSchema = Joi.object({
  role: Joi.string().valid(...VALID_ROLES).required()
});

const updateOpeningSchema = Joi.object({
  isOpen: Joi.boolean().optional(),
  openingsCount: Joi.number().integer().min(0).max(100).optional(),
  title: Joi.string().min(3).max(140).trim().optional(),
  shortTitle: Joi.string().min(2).max(60).trim().optional(),
  department: Joi.string().min(2).max(100).trim().optional(),
  qualification: Joi.string().min(2).max(140).trim().optional(),
  experience: Joi.string().min(2).max(60).trim().optional(),
  urgent: Joi.boolean().optional()
});

module.exports = {
  roleParamSchema,
  updateOpeningSchema
};
