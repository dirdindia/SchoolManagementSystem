const mongoose = require('mongoose');

const salaryPayoutSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StaffProfile',
      required: true
    },
    empCode: {
      type: String,
      required: true,
      trim: true
    },
    staffName: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      required: true,
      trim: true
    },
    dept: {
      type: String,
      required: true,
      trim: true
    },
    month: {
      type: String,
      required: true,
      trim: true
    },
    grossSalary: {
      type: Number,
      required: true,
      min: 0
    },
    deductions: {
      type: Number,
      default: 0,
      min: 0
    },
    bonus: {
      type: Number,
      default: 0,
      min: 0
    },
    netPay: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMode: {
      type: String,
      enum: ['NEFT', 'Bank Transfer', 'UPI', 'Cheque', 'Cash'],
      default: 'NEFT'
    },
    utrNo: {
      type: String,
      trim: true,
      default: ''
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['Paid', 'Pending'],
      default: 'Paid'
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    paidByName: {
      type: String,
      required: true,
      trim: true
    },
    paidAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

salaryPayoutSchema.index({ financialYearId: 1, staffId: 1, month: 1 }, { unique: true });
salaryPayoutSchema.index({ financialYearId: 1, month: 1, paidAt: -1 });

module.exports = {
  SalaryPayout: mongoose.model('SalaryPayout', salaryPayoutSchema)
};
