const mongoose = require('mongoose');

const feeReceiptSchema = new mongoose.Schema(
  {
    receiptNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentEnrollment',
      required: true
    },
    admissionNo: {
      type: String,
      required: true,
      trim: true
    },
    studentName: {
      type: String,
      required: true,
      trim: true
    },
    className: {
      type: String,
      required: true,
      trim: true
    },
    sectionName: {
      type: String,
      required: true,
      trim: true
    },
    periodLabels: {
      type: [String],
      required: true
    },
    baseAmount: {
      type: Number,
      required: true,
      min: 0
    },
    lateFee: {
      type: Number,
      default: 0,
      min: 0
    },
    extraDiscount: {
      type: Number,
      default: 0,
      min: 0
    },
    netPaid: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMode: {
      type: String,
      enum: ['UPI', 'Cash', 'Card', 'NetBanking', 'Cheque'],
      default: 'UPI'
    },
    paymentSource: {
      type: String,
      enum: ['Counter', 'Online Portal'],
      default: 'Counter'
    },
    gatewayOrderId: {
      type: String,
      trim: true,
      default: ''
    },
    transactionRef: {
      type: String,
      trim: true,
      default: ''
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    },
    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    collectedByName: {
      type: String,
      required: true,
      trim: true
    },
    collectedByRole: {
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

feeReceiptSchema.index({ financialYearId: 1, studentId: 1, paidAt: -1 });
feeReceiptSchema.index({ financialYearId: 1, paidAt: -1 });

module.exports = {
  FeeReceipt: mongoose.model('FeeReceipt', feeReceiptSchema)
};
