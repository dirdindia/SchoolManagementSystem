const Joi = require('joi');

const studentLoginSchema = Joi.object({
  identifier: Joi.string().trim().required().messages({
    'any.required': 'Mobile number or Email is required',
    'string.empty': 'Mobile number or Email is required'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
    'string.empty': 'Password is required'
  }),
  studentId: Joi.string().allow('').optional()
});

const studentChangePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).max(64).required().messages({
    'string.min': 'New password must be at least 6 characters'
  })
});

const studentLeaveSchema = Joi.object({
  financialYearId: Joi.string().required(),
  fromDate: Joi.string().trim().required(),
  toDate: Joi.string().trim().required(),
  leaveType: Joi.string().valid('Medical', 'Family', 'Personal', 'Other').default('Medical'),
  reason: Joi.string().trim().min(3).max(500).required()
});

module.exports = {
  studentLoginSchema,
  studentChangePasswordSchema,
  studentLeaveSchema
};
