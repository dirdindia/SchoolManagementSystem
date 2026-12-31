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
    gender: {
      type: String,
      default: '',
      trim: true
    },
    maritalStatus: {
      type: String,
      default: '',
      trim: true
    },
    nationality: {
      type: String,
      default: 'Indian',
      trim: true
    },
    guardianOrSpouseName: {
      type: String,
      default: '',
      trim: true
    },
    alternatePhone: {
      type: String,
      default: '',
      trim: true
    },
    currentCity: {
      type: String,
      default: '',
      trim: true
    },
    currentState: {
      type: String,
      default: '',
      trim: true
    },
    currentPin: {
      type: String,
      default: '',
      trim: true
    },
    permanentAddress: {
      type: String,
      default: '',
      trim: true
    },
    emergencyContactName: {
      type: String,
      default: '',
      trim: true
    },
    emergencyRelation: {
      type: String,
      default: '',
      trim: true
    },
    // Education & Certifications
    specialization: {
      type: String,
      default: '',
      trim: true
    },
    universityName: {
      type: String,
      default: '',
      trim: true
    },
    passingYear: {
      type: String,
      default: '',
      trim: true
    },
    gradeOrPercentage: {
      type: String,
      default: '',
      trim: true
    },
    teachingCertificateType: {
      type: String,
      default: '',
      trim: true
    },
    ctetQualified: {
      type: String,
      default: 'No',
      trim: true
    },
    ctetRollNo: {
      type: String,
      default: '',
      trim: true
    },
    previousSchool: {
      type: String,
      default: '',
      trim: true
    },
    languagesKnown: {
      type: String,
      default: '',
      trim: true
    },
    // Bank & Statutory Details
    bankAccountHolder: {
      type: String,
      default: '',
      trim: true
    },
    bankName: {
      type: String,
      default: '',
      trim: true
    },
    bankBranch: {
      type: String,
      default: '',
      trim: true
    },
    bankAccountNumber: {
      type: String,
      default: '',
      trim: true
    },
    ifscCode: {
      type: String,
      default: '',
      uppercase: true,
      trim: true
    },
    bankAccountType: {
      type: String,
      default: 'Savings',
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
    uanNumber: {
      type: String,
      default: '',
      trim: true
    },
    esiNumber: {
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
