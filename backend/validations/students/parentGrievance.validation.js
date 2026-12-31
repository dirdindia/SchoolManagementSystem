const Joi = require('joi');
const {
  GRIEVANCE_CATEGORIES,
  GRIEVANCE_PRIORITIES
} = require('../../models/students/ParentGrievance');

const createGrievanceSchema = Joi.object({
  financialYearId: Joi.string().required(),
  category: Joi.string().valid(...GRIEVANCE_CATEGORIES).default('Suggestion / Feedback'),
  priority: Joi.string().valid(...GRIEVANCE_PRIORITIES).default('Normal'),
  isAnonymous: Joi.boolean().optional().default(false),
  subject: Joi.string().trim().min(3).max(140).required(),
  description: Joi.string().trim().min(5).max(1200).required()
});

const reviewGrievanceSchema = Joi.object({
  status: Joi.string().valid('In Review', 'Resolved').required(),
  adminResponse: Joi.string().trim().max(800).allow('').optional().default('')
});

module.exports = {
  createGrievanceSchema,
  reviewGrievanceSchema
};
