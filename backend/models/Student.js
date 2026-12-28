const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const DEFAULT_STUDENT_PASSWORD = 'student@123';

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
    readNotificationIds: {
      type: [String],
      default: []
    },
    lastPortalLoginAt: {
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
  if (!this.isModified('portalPassword') || !this.portalPassword) return next();
  if (this.portalPassword.startsWith('$2')) return next();
  const salt = await bcrypt.genSalt(10);
  this.portalPassword = await bcrypt.hash(this.portalPassword, salt);
  next();
});

studentSchema.methods.comparePortalPassword = async function comparePortalPassword(candidate) {
  if (this.portalPassword) {
    return bcrypt.compare(candidate, this.portalPassword);
  }
  return candidate === DEFAULT_STUDENT_PASSWORD;
};

module.exports = {
  Student: mongoose.model('Student', studentSchema),
  DEFAULT_STUDENT_PASSWORD
};
