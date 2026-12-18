const mongoose = require('mongoose');

const COMPLIANCE_CATEGORIES = [
  'Fire & Safety',
  'Board Affiliation',
  'UDISE+ & Gov',
  'Building & Health',
  'Trust & Legal',
  'Other'
];

const COMPLIANCE_STATUSES = [
  'Valid',
  'Permanent',
  'Expiring Soon',
  'Expired',
  'Pending Renewal'
];

const complianceDocSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: COMPLIANCE_CATEGORIES,
      default: 'Fire & Safety'
    },
    certificateNo: {
      type: String,
      trim: true,
      default: ''
    },
    issuingAuthority: {
      type: String,
      trim: true,
      default: ''
    },
    issueDate: {
      type: String,
      trim: true,
      default: ''
    },
    expiryDate: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: COMPLIANCE_STATUSES,
      default: 'Valid'
    },
    documentUrl: {
      type: String,
      trim: true,
      default: ''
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

complianceDocSchema.index({ category: 1, status: 1 });
complianceDocSchema.index({ expiryDate: 1 });

module.exports = {
  ComplianceDoc: mongoose.model('ComplianceDoc', complianceDocSchema),
  COMPLIANCE_CATEGORIES,
  COMPLIANCE_STATUSES
};
