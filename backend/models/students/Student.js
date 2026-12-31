const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const DEFAULT_STUDENT_PASSWORD = 'student@123';
const DEFAULT_PARENT_PASSWORD = 'parent@123';

const studentSchema = new mongoose.Schema(
  {
    admissionNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Male'
    },
    dob: {
      type: String,
      trim: true,
      default: ''
    },
    bloodGroup: {
      type: String,
      trim: true,
      default: ''
    },
    apaarId: {
      type: String,
      trim: true,
      default: ''
    },
    house: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      trim: true,
      default: 'General'
    },
    guardianName: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ''
    },
    address: {
      type: String,
      trim: true,
      default: ''
    },
    city: {
      type: String,
      trim: true,
      default: ''
    },
    state: {
      type: String,
      trim: true,
      default: ''
    },
    pinCode: {
      type: String,
      trim: true,
      default: ''
    },
    permanentAddress: {
      type: String,
      trim: true,
      default: ''
    },
    nationality: {
      type: String,
      trim: true,
      default: 'Indian'
    },
    religion: {
      type: String,
      trim: true,
      default: ''
    },
    motherTongue: {
      type: String,
      trim: true,
      default: ''
    },
    aadhaarLast4: {
      type: String,
      trim: true,
      default: ''
    },
    previousSchool: {
      type: String,
      trim: true,
      default: ''
    },
    medicalConditions: {
      type: String,
      trim: true,
      default: ''
    },
    allergies: {
      type: String,
      trim: true,
      default: ''
    },
    heightCm: {
      type: String,
      trim: true,
      default: ''
    },
    weightKg: {
      type: String,
      trim: true,
      default: ''
    },
    fatherName: {
      type: String,
      trim: true,
      default: ''
    },
    fatherPhone: {
      type: String,
      trim: true,
      default: ''
    },
    fatherOccupation: {
      type: String,
      trim: true,
      default: ''
    },
    motherName: {
      type: String,
      trim: true,
      default: ''
    },
    motherPhone: {
      type: String,
      trim: true,
      default: ''
    },
    motherOccupation: {
      type: String,
      trim: true,
      default: ''
    },
    guardianRelation: {
      type: String,
      trim: true,
      default: ''
    },
    alternatePhone: {
      type: String,
      trim: true,
      default: ''
    },
    emergencyContactName: {
      type: String,
      trim: true,
      default: ''
    },
    emergencyContactPhone: {
      type: String,
      trim: true,
      default: ''
    },
    transportMode: {
      type: String,
      trim: true,
      default: 'Self Drop'
    },
    transportSlabName: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['Active', 'TC Issued', 'Passout / Alumni', 'Inactive'],
      default: 'Active'
    },
    portalPassword: {
      type: String,
      select: false,
      default: ''
    },
    parentPassword: {
      type: String,
      select: false,
      default: ''
    },
    readNotificationIds: {
      type: [String],
      default: []
    },
    lastPortalLoginAt: {
      type: Date
    },
    lastParentLoginAt: {
      type: Date
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

studentSchema.index({ status: 1, name: 1 });
studentSchema.index({ phone: 1 });
studentSchema.index({ email: 1 });

studentSchema.pre('save', async function hashPortalPassword(next) {
  if (this.isModified('portalPassword') && this.portalPassword && !this.portalPassword.startsWith('$2')) {
    const salt = await bcrypt.genSalt(10);
    this.portalPassword = await bcrypt.hash(this.portalPassword, salt);
  }
  if (this.isModified('parentPassword') && this.parentPassword && !this.parentPassword.startsWith('$2')) {
    const salt = await bcrypt.genSalt(10);
    this.parentPassword = await bcrypt.hash(this.parentPassword, salt);
  }
  next();
});

studentSchema.methods.comparePortalPassword = async function comparePortalPassword(candidate) {
  if (this.portalPassword) {
    return bcrypt.compare(candidate, this.portalPassword);
  }
  return candidate === DEFAULT_STUDENT_PASSWORD;
};

studentSchema.methods.compareParentPassword = async function compareParentPassword(candidate) {
  if (this.parentPassword) {
    return bcrypt.compare(candidate, this.parentPassword);
  }
  return candidate === DEFAULT_PARENT_PASSWORD;
};

module.exports = {
  Student: mongoose.model('Student', studentSchema),
  DEFAULT_STUDENT_PASSWORD,
  DEFAULT_PARENT_PASSWORD
};
