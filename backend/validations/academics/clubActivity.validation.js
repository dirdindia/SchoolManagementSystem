const Joi = require('joi');

const awardHousePointsSchema = Joi.object({
  financialYearId: Joi.string().required(),
  houseName: Joi.string().trim().min(2).max(60).required(),
  title: Joi.string().trim().min(2).max(150).required(),
  category: Joi.string().valid('Academic', 'Sports', 'Cultural', 'Discipline', 'Community').default('Academic'),
  points: Joi.number().integer().min(-500).max(500).invalid(0).required(),
  studentId: Joi.string().allow('', null).optional(),
  awardedDate: Joi.string().allow('').max(20).trim().optional(),
  remarks: Joi.string().allow('').max(300).trim().optional()
});

const createClubSchema = Joi.object({
  financialYearId: Joi.string().required(),
  name: Joi.string().trim().min(2).max(100).required(),
  category: Joi.string().valid('STEM', 'Arts & Culture', 'Sports', 'Literary', 'Social Service').default('STEM'),
  description: Joi.string().allow('').max(500).trim().optional(),
  schedule: Joi.string().allow('').max(120).trim().optional(),
  venue: Joi.string().allow('').max(120).trim().optional(),
  maxMembers: Joi.number().integer().min(5).max(250).default(40)
});

module.exports = {
  awardHousePointsSchema,
  createClubSchema
};
