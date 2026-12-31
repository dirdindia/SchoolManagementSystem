const Joi = require('joi');

const gradeRuleSchema = Joi.object({
  grade: Joi.string().min(1).max(10).trim().uppercase().required(),
  minMarks: Joi.number().min(0).max(100).required(),
  maxMarks: Joi.number().min(Joi.ref('minMarks')).max(100).required(),
  gradePoint: Joi.number().min(0).max(10).required(),
  remark: Joi.string().allow('').max(100).trim().optional(),
  isPass: Joi.boolean().default(true)
});

module.exports = { gradeRuleSchema };
