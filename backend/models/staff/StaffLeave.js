const mongoose = require('mongoose');

const staffLeaveSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StaffProfile',
      default: null
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    empCode: {
      type: String,
      trim: true,
      default: ''
    },
    staffName: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      trim: true,
      default: 'teacher'
    },
    leaveType: {
      type: String,
      enum: ['Casual', 'Medical', 'Earned', 'Duty', 'Other'],
      default: 'Casual'
    },
    fromDate: {
      type: String,
      required: true,
      trim: true
    },
    toDate: {
      type: String,
      required: true,
      trim: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    daysCount: {
      type: Number,
      default: 1,
      min: 1
    },
    requiresDualApproval: {
      type: Boolean,
      default: false
    },
    workflowRuleName: {
      type: String,
      trim: true,
      default: 'Standard Leave Approval'
    },
    workflowStage: {
      type: String,
      trim: true,
      default: 'Awaiting Principal / HR Review'
    },
    level1Verifier: {
      type: String,
      trim: true,
      default: 'HR Manager'
    },
    level2Approver: {
      type: String,
      trim: true,
      default: 'Principal'
    },
    slaText: {
      type: String,
      trim: true,
      default: '24 Hours'
    },
    escalationTo: {
      type: String,
      trim: true,
      default: 'School Admin'
    },
    status: {
      type: String,
      enum: ['Pending', 'Level 1 Verified', 'Approved', 'Rejected'],
      default: 'Pending'
    },
    level1VerifiedByName: {
      type: String,
      trim: true,
      default: ''
    },
    level1VerifiedAt: {
      type: Date,
      default: null
    },
    level1Remarks: {
      type: String,
      trim: true,
      default: ''
    },
    reviewedByName: {
      type: String,
      trim: true,
      default: ''
    },
    reviewedAt: {
      type: Date,
      default: null
    },
    remarks: {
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

staffLeaveSchema.index({ financialYearId: 1, userId: 1, createdAt: -1 });
staffLeaveSchema.index({ financialYearId: 1, status: 1, createdAt: -1 });

module.exports = {
  StaffLeave: mongoose.model('StaffLeave', staffLeaveSchema)
};
