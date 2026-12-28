const mongoose = require('mongoose');

const BILLING_CYCLES = ['Monthly', 'Quarterly', 'Half-Yearly', 'Annual'];

const concessionRuleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    discountType: {
      type: String,
      enum: ['Percent', 'Flat'],
      default: 'Percent'
    },
    value: {
      type: Number,
      required: true,
      min: 0
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { _id: false }
);

const transportSlabSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['School Bus', 'Hostel'],
      default: 'School Bus'
    },
    annualFee: {
      type: Number,
      required: true,
      min: 0
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { _id: false }
);

const feeSetupConfigSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true,
      unique: true
    },
    billingCycle: {
      type: String,
      enum: BILLING_CYCLES,
      default: 'Quarterly'
    },
    dueDayOfPeriod: {
      type: Number,
      default: 10,
      min: 1,
      max: 28
    },
    graceDays: {
      type: Number,
      default: 5,
      min: 0,
      max: 30
    },
    lateFeePerDay: {
      type: Number,
      default: 0,
      min: 0
    },
    lateFeeFlat: {
      type: Number,
      default: 0,
      min: 0
    },
    concessions: {
      type: [concessionRuleSchema],
      default: []
    },
    transportSlabs: {
      type: [transportSlabSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const classFeeSlabSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SchoolClass',
      required: true
    },
    className: {
      type: String,
      required: true,
      trim: true
    },
    wing: {
      type: String,
      trim: true,
      default: ''
    },
    tuitionAnnual: {
      type: Number,
      default: 0,
      min: 0
    },
    annualCharges: {
      type: Number,
      default: 0,
      min: 0
    },
    examFee: {
      type: Number,
      default: 0,
      min: 0
    },
    otherFee: {
      type: Number,
      default: 0,
      min: 0
    },
    admissionFeeOneTime: {
      type: Number,
      default: 0,
      min: 0
    },
    totalAnnual: {
      type: Number,
      default: 0,
      min: 0
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

classFeeSlabSchema.index({ financialYearId: 1, classId: 1 }, { unique: true });

module.exports = {
  FeeSetupConfig: mongoose.model('FeeSetupConfig', feeSetupConfigSchema),
  ClassFeeSlab: mongoose.model('ClassFeeSlab', classFeeSlabSchema),
  BILLING_CYCLES
};
