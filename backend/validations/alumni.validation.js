const Joi = require('joi');

const alumniBodySchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().required(),
  batchYear: Joi.string().pattern(/^\d{4}$/).required().messages({
    'string.pattern.base': 'Batch year must be a 4-digit year (e.g. 2020)'
  }),
  stream: Joi.string().valid('Science', 'Commerce', 'Humanities', 'General').default('Science'),
  admissionNo: Joi.string().allow('').max(40).trim().optional(),
  currentRole: Joi.string().allow('').max(120).trim().optional(),
  companyOrCollege: Joi.string().allow('').max(120).trim().optional(),
  phone: Joi.string().allow('').max(30).trim().optional(),
  email: Joi.string().allow('').email({ tlds: { allow: false } }).lowercase().trim().optional(),
  city: Joi.string().allow('').max(60).trim().optional(),
  mentorTrack: Joi.string().allow('').max(80).trim().default('None'),
  isAvailableMentor: Joi.boolean().default(false),
  isVerified: Joi.boolean().default(true)
});

module.exports = { alumniBodySchema };
