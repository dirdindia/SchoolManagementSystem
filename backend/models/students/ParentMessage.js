const mongoose = require('mongoose');

const threadItemSchema = new mongoose.Schema(
  {
    senderRole: {
      type: String,
      enum: ['parent', 'teacher'],
      required: true
    },
    senderName: {
      type: String,
      required: true,
      trim: true
    },
    text: {
      type: String,
      required: true,
      trim: true
    },
    sentAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const parentMessageSchema = new mongoose.Schema(
  {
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
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SchoolClass',
      default: null
    },
    className: {
      type: String,
      trim: true,
      default: ''
    },
    sectionName: {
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
    teacherUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    teacherName: {
      type: String,
      trim: true,
      default: ''
    },
    subject: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['Open', 'Replied', 'Resolved'],
      default: 'Open'
    },
    messages: {
      type: [threadItemSchema],
      default: []
    },
    lastMessageAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

parentMessageSchema.index({ financialYearId: 1, studentId: 1, lastMessageAt: -1 });
parentMessageSchema.index({ financialYearId: 1, classId: 1, sectionName: 1, lastMessageAt: -1 });

module.exports = {
  ParentMessage: mongoose.model('ParentMessage', parentMessageSchema)
};
