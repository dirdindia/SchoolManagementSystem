const Joi = require('joi');

const createParentThreadSchema = Joi.object({
  financialYearId: Joi.string().required(),
  subject: Joi.string().trim().min(2).max(120).required(),
  message: Joi.string().trim().min(2).max(1000).required()
});

const replyParentThreadSchema = Joi.object({
  message: Joi.string().trim().min(2).max(1000).required(),
  markResolved: Joi.boolean().optional().default(false)
});

module.exports = {
  createParentThreadSchema,
  replyParentThreadSchema
};
