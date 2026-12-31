const Joi = require('joi');
const { BILLING_CYCLES } = require('../../models/finance/FeeStructure');

const objectId = Joi.string().hex().length(24);

const feeConfigBodySchema = Joi.object({
  financialYearId: objectId.required(),
  billingCycle: Joi.string().valid(...BILLING_CYCLES).default('Quarterly'),
  dueDayOfPeriod: Joi.number().integer().min(1).max(28).default(10),
  graceDays: Joi.number().integer().min(0).max(30).default(5),
  lateFeePerDay: Joi.number().min(0).max(10000).default(0),
  lateFeeFlat: Joi.number().min(0).max(50000).default(0),
  concessions: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().min(2).max(60).required(),
        discountType: Joi.string().valid('Percent', 'Flat').default('Percent'),
        value: Joi.number().min(0).max(1000000).required(),
        notes: Joi.string().trim().max(160).allow('').default('')
      })
    )
    .default([]),
  transportSlabs: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().min(2).max(80).required(),
        type: Joi.string().valid('School Bus', 'Hostel').default('School Bus'),
        annualFee: Joi.number().min(0).max(5000000).required(),
        notes: Joi.string().trim().max(160).allow('').default('')
      })
    )
    .default([])
});

const feeSlabsBodySchema = Joi.object({
  financialYearId: objectId.required(),
  classIds: Joi.array().items(objectId).min(1).required(),
  tuitionAnnual: Joi.number().min(0).max(5000000).required(),
  annualCharges: Joi.number().min(0).max(5000000).default(0),
  examFee: Joi.number().min(0).max(500000).default(0),
  otherFee: Joi.number().min(0).max(500000).default(0),
  admissionFeeOneTime: Joi.number().min(0).max(1000000).default(0),
  notes: Joi.string().trim().max(200).allow('').default('')
});

const copyFeeSetupSchema = Joi.object({
  sourceFinancialYearId: objectId.required(),
  targetFinancialYearId: objectId.required()
});

module.exports = {
  feeConfigBodySchema,
  feeSlabsBodySchema,
  copyFeeSetupSchema
};
