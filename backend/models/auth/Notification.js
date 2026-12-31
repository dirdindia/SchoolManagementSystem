const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  // Admin / Staff operational alerts
  'application',
  'admission',
  'approval',
  'payroll',
  'system',
  // Student / Parent / Academic alerts
  'notice',
  'fee',
  'leave',
  'certificate',
  'holiday',
  'homework',
  'exam',
  'attendance',
  'message',
  'grievance'
];

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      default: 'application'
    },
    targetRoles: {
      type: [String],
      default: ['super_admin', 'admin', 'hr', 'principal']
    },
    // Optional targeting for student/class-specific alerts
    targetStudentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null
    },
    targetClassId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SchoolClass',
      default: null
    },
    // Optional targeting for specific staff/teacher User account
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    link: {
      type: String,
      default: '/staff?tab=requests',
      trim: true
    },
    targetTab: {
      type: String,
      default: 'home',
      trim: true
    },
    refId: {
      type: String,
      default: '',
      trim: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    readByIds: {
      type: [mongoose.Schema.Types.ObjectId],
      default: []
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Fast bell query by role + unread + newest first
notificationSchema.index({ targetRoles: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ targetRoles: 1, targetStudentId: 1, createdAt: -1 });
notificationSchema.index({ targetRoles: 1, targetUserId: 1, createdAt: -1 });
notificationSchema.index({ refId: 1 });
// Auto-expire notifications older than 30 days to keep collection lean
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

module.exports = {
  Notification: mongoose.model('Notification', notificationSchema),
  NOTIFICATION_TYPES
};
