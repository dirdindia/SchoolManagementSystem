const mongoose = require('mongoose');

const CERTIFICATE_TYPES = [
  'Bonafide Certificate',
  'Character Certificate',
  'Transfer Certificate (TC)',
  'Fee Paid Certificate'
];

const CERTIFICATE_STATUSES = [
  'Pending',
  'Under Review',
  'Approved & Issued',
  'Rejected'
];

const certificateRequestSchema = new mongoose.Schema(
  {
    requestNo: {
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
    guardianName: {
      type: String,
      trim: true,
      default: ''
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
    rollNo: {
      type: Number,
      default: 0
    },
    certificateType: {
      type: String,
      enum: CERTIFICATE_TYPES,
      required: true
    },
    purpose: {
      type: String,
      required: true,
      trim: true
    },
    lastAttendedDate: {
      type: String,
      trim: true,
      default: ''
    },
    destinationSchool: {
      type: String,
      trim: true,
      default: ''
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    },
    nocChecks: {
      feeClear: { type: Boolean, default: false },
      feePendingAmount: { type: Number, default: 0 },
      feePaidTotal: { type: Number, default: 0 },
      libraryClear: { type: Boolean, default: true },
      transportClear: { type: Boolean, default: true }
    },
    status: {
      type: String,
      enum: CERTIFICATE_STATUSES,
      default: 'Pending'
    },
    certificateNo: {
      type: String,
      trim: true,
      default: ''
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: ''
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reviewedByName: {
      type: String,
      trim: true,
      default: ''
    },
    issuedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

certificateRequestSchema.index({ financialYearId: 1, studentId: 1, createdAt: -1 });
certificateRequestSchema.index({ financialYearId: 1, status: 1, createdAt: -1 });

module.exports = {
  CertificateRequest: mongoose.model('CertificateRequest', certificateRequestSchema),
  CERTIFICATE_TYPES,
  CERTIFICATE_STATUSES
};
