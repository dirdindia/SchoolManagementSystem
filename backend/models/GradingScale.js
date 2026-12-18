const mongoose = require('mongoose');

const gradingScaleSchema = new mongoose.Schema(
  {
    grade: {
      type: String,
      required: [true, 'Grade label is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    minMarks: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    maxMarks: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    gradePoint: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    remark: {
      type: String,
      trim: true,
      default: ''
    },
    isPass: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

gradingScaleSchema.index({ minMarks: -1 });

const GradingScale = mongoose.model('GradingScale', gradingScaleSchema);

module.exports = { GradingScale };
