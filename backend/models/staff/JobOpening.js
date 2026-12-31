const mongoose = require('mongoose');

const VALID_ROLES = [
  'teacher',
  'principal',
  'coordinator',
  'reception',
  'exam_controller',
  'accountant',
  'librarian',
  'transport',
  'hostel',
  'inventory',
  'hr',
  'health',
  'admin'
];

const jobOpeningSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: true,
      unique: true,
      enum: VALID_ROLES
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    shortTitle: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: ['Teaching Faculty', 'Leadership', 'Operations & Support']
    },
    department: {
      type: String,
      required: true,
      trim: true
    },
    experience: {
      type: String,
      default: '2 - 5 Years',
      trim: true
    },
    qualification: {
      type: String,
      default: 'Graduate / Post Graduate',
      trim: true
    },
    highlights: {
      type: [String],
      default: []
    },
    isOpen: {
      type: Boolean,
      default: false
    },
    openingsCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    urgent: {
      type: Boolean,
      default: false
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Compound index for high-speed public Careers listing & category filter
jobOpeningSchema.index({ isOpen: 1, openingsCount: 1, category: 1 });

module.exports = {
  JobOpening: mongoose.model('JobOpening', jobOpeningSchema),
  VALID_ROLES
};
