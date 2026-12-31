const mongoose = require('mongoose');
const { VALID_ROLES } = require('./JobOpening');

const APPLICATION_STATUSES = [
  'Pending',
  'Interview Scheduled',
  'Mock Test / Evaluation',
  'Approved',
  'Rejected'
];

const jobApplicationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    role: {
      type: String,
      required: true,
      enum: VALID_ROLES
    },
    roleTitle: {
      type: String,
      required: true,
      trim: true
    },
    department: {
      type: String,
      required: true,
      trim: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    qualification: {
      type: String,
      required: true,
      trim: true
    },
    experience: {
      type: String,
      default: '2 - 5 Years',
      trim: true
    },
    specialization: {
      type: String,
      default: '',
      trim: true
    },
    noticePeriod: {
      type: String,
      default: 'Immediate / 15 Days',
      trim: true
    },
    resumeFileName: {
      type: String,
      default: '',
      trim: true
    },
    resumeLink: {
      type: String,
      default: '',
      trim: true
    },
    coverNote: {
      type: String,
      default: '',
      trim: true
    },
    consentVerified: {
      type: Boolean,
      default: true
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Pending'
    },
    interviewDate: {
      type: String,
      default: '',
      trim: true
    },
    interviewType: {
      type: String,
      enum: ['Online', 'Offline'],
      default: 'Offline'
    },
    meetingLink: {
      type: String,
      default: '',
      trim: true
    },
    interviewVenue: {
      type: String,
      default: '',
      trim: true
    },
    interviewMode: {
      type: String,
      enum: ['In-Person Demo', 'Skill / Mock Test', 'Online Video', 'Panel Interview'],
      default: 'In-Person Demo'
    },
    mockTestScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    interviewerRemarks: {
      type: String,
      default: '',
      trim: true
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    issuedEmpCode: {
      type: String,
      default: '',
      trim: true
    },
    issuedEmail: {
      type: String,
      default: '',
      lowercase: true,
      trim: true
    },
    issuedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedDept: {
      type: String,
      default: '',
      trim: true
    },
    assignedDesignation: {
      type: String,
      default: '',
      trim: true
    },
    assignedSubject: {
      type: String,
      default: '',
      trim: true
    },
    assignedClasses: {
      type: String,
      default: '',
      trim: true
    },
    salaryGross: {
      type: String,
      default: '₹60,000',
      trim: true
    },
    joiningDate: {
      type: String,
      default: '',
      trim: true
    },
    policeVerified: {
      type: String,
      enum: ['Verified', 'Pending (30-Day Grace)'],
      default: 'Verified'
    },
    pocso: {
      type: String,
      enum: ['Certified', 'Scheduled This Week'],
      default: 'Certified'
    },
    approvedAt: {
      type: Date
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// High-speed Admin review queue & duplicate-application lookup indexes
jobApplicationSchema.index({ status: 1, createdAt: -1 });
jobApplicationSchema.index({ email: 1, role: 1 });

module.exports = {
  JobApplication: mongoose.model('JobApplication', jobApplicationSchema),
  APPLICATION_STATUSES
};
