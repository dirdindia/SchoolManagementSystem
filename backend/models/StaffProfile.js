const mongoose = require('mongoose');
const { VALID_ROLES } = require('./JobOpening');

const staffProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    empCode: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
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
    role: {
      type: String,
      required: true,
      enum: [...VALID_ROLES, 'super_admin']
    },
    category: {
      type: String,
      enum: ['Teaching Faculty', 'Leadership', 'Non-Teaching & Ops'],
      default: 'Non-Teaching & Ops'
    },
    dept: {
      type: String,
      required: true,
      trim: true
    },
    designation: {
      type: String,
      default: '',
      trim: true
    },
    subject: {
      type: String,
      default: '',
      trim: true
    },
    classes: {
      type: String,
      default: '',
      trim: true
    },
    qualification: {
      type: String,
      default: '',
      trim: true
    },
    experience: {
      type: String,
      default: '',
      trim: true
    },
    salaryGross: {
      type: String,
      default: '₹55,000',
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
    // Self-editable profile & personal details added by staff after login
    avatar: {
      type: String,
      default: ''
    },
    bio: {
      type: String,
      default: '',
      trim: true
    },
    address: {
      type: String,
      default: '',
      trim: true
    },
    emergencyContact: {
      type: String,
      default: '',
      trim: true
    },
    bloodGroup: {
      type: String,
      default: '',
      trim: true
    },
    dateOfBirth: {
      type: String,
      default: '',
      trim: true
    },
    bankAccountHolder: {
      type: String,
      default: '',
      trim: true
    },
    bankLast4: {
      type: String,
      default: '',
      trim: true
    },
    panNumber: {
      type: String,
      default: '',
      uppercase: true,
      trim: true
    },
    aadhaarLast4: {
      type: String,
      default: '',
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    forceReset: {
      type: Boolean,
      default: true
    },
    lastPasswordSetAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Compound index for server-side paginated directory queries
staffProfileSchema.index({ category: 1, role: 1, isActive: 1, createdAt: -1 });

module.exports = {
  StaffProfile: mongoose.model('StaffProfile', staffProfileSchema)
};
