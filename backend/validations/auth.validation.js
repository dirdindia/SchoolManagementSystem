const Joi = require('joi');

const loginSchema = Joi.object({
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().required()
    .messages({
      'string.email': 'Please enter a valid email address.',
      'any.required': 'Email is required.'
    }),
  password: Joi.string().min(6).max(64).required()
    .messages({
      'string.min': 'Password must be at least 6 characters.',
      'any.required': 'Password is required.'
    })
});

const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(80).trim().required(),
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().required(),
  password: Joi.string().min(6).max(64).required(),
  role: Joi.string().valid(
    'super_admin', 'admin', 'principal', 'teacher', 'accountant', 'hr',
    'reception', 'coordinator', 'exam_controller', 'librarian',
    'transport', 'hostel', 'inventory', 'health'
  ).default('admin'),
  empCode: Joi.string().max(24).trim().optional()
});

module.exports = {
  loginSchema,
  createUserSchema
};
