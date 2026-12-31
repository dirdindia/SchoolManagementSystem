const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    capacity: {
      type: Number,
      default: 40,
      min: 1,
      max: 200
    },
    strength: {
      type: Number,
      default: 0,
      min: 0
    },
    roomNo: {
      type: String,
      trim: true,
      default: ''
    },
    classTeacher: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { _id: true }
);

const schoolClassSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Class name is required'],
      unique: true,
      trim: true
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    wing: {
      type: String,
      required: true,
      enum: ['Pre-Primary', 'Primary', 'Middle', 'Secondary', 'Senior Secondary']
    },
    order: {
      type: Number,
      default: 0
    },
    sections: {
      type: [sectionSchema],
      default: []
    },
    streams: {
      type: [String],
      default: []
    },
    subjects: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
      default: []
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

schoolClassSchema.index({ order: 1 });
schoolClassSchema.index({ wing: 1, isActive: 1 });

const SchoolClass = mongoose.model('SchoolClass', schoolClassSchema);

module.exports = { SchoolClass };
