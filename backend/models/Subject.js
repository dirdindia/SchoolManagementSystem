const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true
    },
    wing: {
      type: String,
      trim: true,
      default: 'All Classes'
    },
    type: {
      type: String,
      trim: true,
      default: 'Compulsory'
    },
    periodsPerWeek: {
      type: Number,
      default: 5,
      min: 1,
      max: 20
    },
    practicalInfo: {
      type: String,
      trim: true,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

subjectSchema.index({ wing: 1, isActive: 1 });

const Subject = mongoose.model('Subject', subjectSchema);

module.exports = { Subject };
