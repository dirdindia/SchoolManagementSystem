const mongoose = require('mongoose');

const studentLeaveSchema = new mongoose.Schema(
  {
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
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SchoolClass',
      required: true
    },
    sectionName: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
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
    leaveType: {
      type: String,
      enum: ['Medical', 'Family', 'Personal', 'Other'],
      default: 'Medical'
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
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

studentLeaveSchema.index({ financialYearId: 1, studentId: 1, createdAt: -1 });

module.exports = {
  StudentLeave: mongoose.model('StudentLeave', studentLeaveSchema)
};
