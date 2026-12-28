const mongoose = require('mongoose');

const studentEnrollmentSchema = new mongoose.Schema(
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
    className: {
      type: String,
      required: true,
      trim: true
    },
    sectionName: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    rollNo: {
      type: Number,
      default: 1,
      min: 1
    },
    feeStatus: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending'
    },
    status: {
      type: String,
      enum: ['Enrolled', 'Promoted', 'TC Issued', 'Passout'],
      default: 'Enrolled'
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

studentEnrollmentSchema.index({ financialYearId: 1, studentId: 1 }, { unique: true });
studentEnrollmentSchema.index({ financialYearId: 1, classId: 1, sectionName: 1, rollNo: 1 });
studentEnrollmentSchema.index({ financialYearId: 1, status: 1 });

module.exports = {
  StudentEnrollment: mongoose.model('StudentEnrollment', studentEnrollmentSchema)
};
