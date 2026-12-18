const mongoose = require('mongoose');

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
      enum: ['application', 'admission', 'approval', 'payroll', 'system'],
      default: 'application'
    },
    targetRoles: {
      type: [String],
      default: ['super_admin', 'admin', 'hr', 'principal']
    },
    link: {
      type: String,
      default: '/staff?tab=requests',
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
notificationSchema.index({ refId: 1 });
// Auto-expire notifications older than 30 days to keep collection lean
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

module.exports = {
  Notification: mongoose.model('Notification', notificationSchema)
};
