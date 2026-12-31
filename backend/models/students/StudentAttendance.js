const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    admissionNo: {
      type: String,
      trim: true,
      default: ''
    },
    studentName: {
      type: String,
      trim: true,
      default: ''
    },
    rollNo: {
      type: Number,
      default: 1
    },
    status: {
      type: String,
      enum: ['P', 'A', 'L', 'LV'],
      default: 'P'
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { _id: false }
);

const studentAttendanceSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    date: {
      type: String,
      required: true,
      trim: true
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SchoolClass',
      required: true
    },
    className: {
      type: String,
      required: true,
      trim: true
    },
    sectionName: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    mode: {
      type: String,
      enum: ['daily', 'period'],
      default: 'daily'
    },
    slotNo: {
      type: Number,
      default: 0,
      min: 0,
      max: 15
    },
    subjectName: {
      type: String,
      trim: true,
      default: ''
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    markedByName: {
      type: String,
      trim: true,
      default: ''
    },
    records: {
      type: [attendanceRecordSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

studentAttendanceSchema.index(
  { financialYearId: 1, date: 1, classId: 1, sectionName: 1, mode: 1, slotNo: 1 },
  { unique: true }
);
studentAttendanceSchema.index({ financialYearId: 1, 'records.studentId': 1, date: -1 });

module.exports = {
  StudentAttendance: mongoose.model('StudentAttendance', studentAttendanceSchema)
};
