const Joi = require('joi');
const { HOLIDAY_TYPES } = require('../../models/school/FinancialYear');

const financialYearBodySchema = Joi.object({
  label: Joi.string().trim().min(4).max(20).required(),
  startDate: Joi.string().trim().pattern(/^\d{4}-\d{2}-\d{2}$/).required().messages({
    'string.pattern.base': 'Start date must be in YYYY-MM-DD format.'
  }),
  endDate: Joi.string().trim().pattern(/^\d{4}-\d{2}-\d{2}$/).required().messages({
    'string.pattern.base': 'End date must be in YYYY-MM-DD format.'
  }),
  workingDays: Joi.number().integer().min(1).max(366).default(220),
  isActive: Joi.boolean().default(false),
  isLocked: Joi.boolean().default(false),
  notes: Joi.string().trim().max(240).allow('').default('')
});

const holidayBodySchema = Joi.object({
  date: Joi.string().trim().min(3).max(60).required(),
  title: Joi.string().trim().min(2).max(120).required(),
  type: Joi.string().valid(...HOLIDAY_TYPES).default('Gazetted Holiday'),
  wings: Joi.string().trim().max(100).allow('').default('Campus Closed')
});

const cloneFySetupSchema = Joi.object({
  sourceFinancialYearId: Joi.string().hex().length(24).required(),
  targetFinancialYearId: Joi.string().hex().length(24).required(),
  cloneFeeSetup: Joi.boolean().default(true),
  cloneClassAllocations: Joi.boolean().default(true),
  cloneTimetableSchedule: Joi.boolean().default(true),
  overwriteExisting: Joi.boolean().default(false)
});

module.exports = {
  financialYearBodySchema,
  holidayBodySchema,
  cloneFySetupSchema
};
