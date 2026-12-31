const mongoose = require('mongoose');

const subjectTeacherSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    subjectCode: {
      type: String,
      trim: true,
      default: ''
    },
    subjectName: {
      type: String,
      trim: true,
      default: ''
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StaffProfile',
      default: null
    },
    teacherName: {
      type: String,
      trim: true,
      default: ''
    },
    periodsPerWeek: {
      type: Number,
      default: 5,
      min: 0,
      max: 40
    }
  },
  { _id: false }
);

const classAllocationSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SchoolClass',
      required: true
    },
    sectionName: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    classTeacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StaffProfile',
      default: null
    },
    classTeacherName: {
      type: String,
      trim: true,
      default: ''
    },
    subjectTeachers: {
      type: [subjectTeacherSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

classAllocationSchema.index(
  { financialYearId: 1, classId: 1, sectionName: 1 },
  { unique: true }
);
classAllocationSchema.index({ financialYearId: 1, classTeacherId: 1 });

module.exports = {
  ClassAllocation: mongoose.model('ClassAllocation', classAllocationSchema)
};
