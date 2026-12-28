const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

const collectFeeSchema = Joi.object({
  financialYearId: objectId.required(),
  studentId: objectId.required(),
  periodLabels: Joi.array().items(Joi.string().trim().min(1).max(40)).min(1).required(),
  baseAmount: Joi.number().min(0).max(5000000).optional(),
  lateFee: Joi.number().min(0).max(500000).default(0),
  extraDiscount: Joi.number().min(0).max(500000).default(0),
  paymentMode: Joi.string().valid('UPI', 'Cash', 'Card', 'NetBanking', 'Cheque').default('UPI'),
  transactionRef: Joi.string().trim().max(120).allow('').default(''),
  remarks: Joi.string().trim().max(240).allow('').default('')
});

const paySalarySchema = Joi.object({
  financialYearId: objectId.required(),
  staffId: objectId.required(),
  month: Joi.string().trim().pattern(/^\d{4}-\d{2}$/).required().messages({
    'string.pattern.base': 'Month must be in YYYY-MM format.'
  }),
  grossSalary: Joi.number().min(0).max(5000000).required(),
  deductions: Joi.number().min(0).max(5000000).default(0),
  bonus: Joi.number().min(0).max(5000000).default(0),
  paymentMode: Joi.string().valid('NEFT', 'Bank Transfer', 'UPI', 'Cheque', 'Cash').default('NEFT'),
  utrNo: Joi.string().trim().max(120).allow('').default(''),
  notes: Joi.string().trim().max(240).allow('').default('')
});

module.exports = {
  collectFeeSchema,
  paySalarySchema
};
