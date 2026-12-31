const mongoose = require('mongoose');

const GRIEVANCE_CATEGORIES = [
  'Academic',
  'Fee & Billing',
  'Transport & Safety',
  'Facilities & Hygiene',
  'Staff & Discipline',
  'Suggestion / Feedback'
];

const GRIEVANCE_PRIORITIES = ['Normal', 'High', 'Urgent'];
const GRIEVANCE_STATUSES = ['Open', 'In Review', 'Resolved'];

const parentGrievanceSchema = new mongoose.Schema(
  {
    ticketNo: {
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
    studentName: {
      type: String,
      required: true,
      trim: true
    },
    admissionNo: {
      type: String,
      trim: true,
      default: ''
    },
    classLabel: {
      type: String,
      trim: true,
      default: ''
    },
    guardianName: {
      type: String,
      trim: true,
      default: 'Parent'
    },
    parentPhone: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      enum: GRIEVANCE_CATEGORIES,
      default: 'Suggestion / Feedback'
    },
    priority: {
      type: String,
      enum: GRIEVANCE_PRIORITIES,
      default: 'Normal'
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    subject: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: GRIEVANCE_STATUSES,
      default: 'Open'
    },
    adminResponse: {
      type: String,
      trim: true,
      default: ''
    },
    resolvedByName: {
      type: String,
      trim: true,
      default: ''
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

parentGrievanceSchema.index({ financialYearId: 1, studentId: 1, createdAt: -1 });
parentGrievanceSchema.index({ financialYearId: 1, status: 1, createdAt: -1 });

module.exports = {
  ParentGrievance: mongoose.model('ParentGrievance', parentGrievanceSchema),
  GRIEVANCE_CATEGORIES,
  GRIEVANCE_PRIORITIES,
  GRIEVANCE_STATUSES
};
