const mongoose = require('mongoose');

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const periodSlotSchema = new mongoose.Schema(
  {
    slotNo: {
      type: Number,
      required: true,
      min: 1,
      max: 15
    },
    label: {
      type: String,
      required: true,
      trim: true
    },
    startTime: {
      type: String,
      required: true,
      trim: true
    },
    endTime: {
      type: String,
      required: true,
      trim: true
    },
    isBreak: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const periodScheduleSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true,
      unique: true
    },
    days: {
      type: [String],
      default: WEEK_DAYS
    },
    slots: {
      type: [periodSlotSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const timetableEntrySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: WEEK_DAYS,
      required: true
    },
    slotNo: {
      type: Number,
      required: true,
      min: 1,
      max: 15
    },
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
    }
  },
  { _id: false }
);

const classTimetableSchema = new mongoose.Schema(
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
    entries: {
      type: [timetableEntrySchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

classTimetableSchema.index(
  { financialYearId: 1, classId: 1, sectionName: 1 },
  { unique: true }
);
classTimetableSchema.index({
  financialYearId: 1,
  'entries.teacherId': 1,
  'entries.day': 1,
  'entries.slotNo': 1
});

module.exports = {
  PeriodSchedule: mongoose.model('PeriodSchedule', periodScheduleSchema),
  ClassTimetable: mongoose.model('ClassTimetable', classTimetableSchema),
  WEEK_DAYS
};
