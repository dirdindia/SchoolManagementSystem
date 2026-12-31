const mongoose = require('mongoose');

const examTermSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    termType: {
      type: String,
      enum: ['Unit Test', 'Mid-Term', 'Annual', 'Pre-Board', 'Practical'],
      default: 'Mid-Term'
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    weightagePct: {
      type: Number,
      default: 100,
      min: 1,
      max: 100
    },
    marksEntryOpen: {
      type: Boolean,
      default: true
    },
    admitCardReleased: {
      type: Boolean,
      default: false
    },
    requireFeeClearance: {
      type: Boolean,
      default: true
    },
    isPublished: {
      type: Boolean,
      default: false
    },
    publishedAt: {
      type: Date,
      default: null
    },
    instructions: {
      type: String,
      trim: true,
      default:
        'Carry your printed Hall Ticket & School ID Card daily. Electronic devices are strictly prohibited in the examination hall. Report 20 minutes prior to commencement.'
    },
    createdByName: {
      type: String,
      trim: true,
      default: 'Exam Controller'
    }
  },
  { timestamps: true, versionKey: false }
);

examTermSchema.index({ financialYearId: 1, code: 1 }, { unique: true });
examTermSchema.index({ financialYearId: 1, startDate: 1 });

const examScheduleSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    examTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExamTerm',
      required: true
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
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    subjectCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: ''
    },
    subjectName: {
      type: String,
      required: true,
      trim: true
    },
    examDate: {
      type: Date,
      required: true
    },
    startTime: {
      type: String,
      trim: true,
      default: '09:00'
    },
    endTime: {
      type: String,
      trim: true,
      default: '12:00'
    },
    shift: {
      type: String,
      enum: ['Morning', 'Afternoon'],
      default: 'Morning'
    },
    maxMarks: {
      type: Number,
      default: 100,
      min: 1,
      max: 500
    },
    passingMarks: {
      type: Number,
      default: 33,
      min: 0,
      max: 500
    },
    practicalMaxMarks: {
      type: Number,
      default: 0,
      min: 0,
      max: 200
    },
    roomHint: {
      type: String,
      trim: true,
      default: 'Main Examination Block'
    }
  },
  { timestamps: true, versionKey: false }
);

examScheduleSchema.index({ examTermId: 1, classId: 1, subjectId: 1 }, { unique: true });
examScheduleSchema.index({ financialYearId: 1, examTermId: 1, examDate: 1 });

const examMarkSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    examTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExamTerm',
      required: true
    },
    examScheduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExamSchedule',
      required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentEnrollment',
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
      required: true,
      trim: true
    },
    marksObtained: {
      type: Number,
      default: 0,
      min: 0
    },
    practicalMarks: {
      type: Number,
      default: 0,
      min: 0
    },
    graceMarks: {
      type: Number,
      default: 0,
      min: 0,
      max: 25
    },
    totalMarks: {
      type: Number,
      default: 0,
      min: 0
    },
    maxMarks: {
      type: Number,
      default: 100,
      min: 1
    },
    isAbsent: {
      type: Boolean,
      default: false
    },
    grade: {
      type: String,
      trim: true,
      default: ''
    },
    gradePoint: {
      type: Number,
      default: 0
    },
    isPass: {
      type: Boolean,
      default: true
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    enteredByName: {
      type: String,
      trim: true,
      default: ''
    },
    moderatedByName: {
      type: String,
      trim: true,
      default: ''
    },
    moderationNote: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true, versionKey: false }
);

examMarkSchema.index({ examScheduleId: 1, studentId: 1 }, { unique: true });
examMarkSchema.index({ financialYearId: 1, examTermId: 1, classId: 1, sectionName: 1 });
examMarkSchema.index({ financialYearId: 1, studentId: 1, examTermId: 1 });

module.exports = {
  ExamTerm: mongoose.model('ExamTerm', examTermSchema),
  ExamSchedule: mongoose.model('ExamSchedule', examScheduleSchema),
  ExamMark: mongoose.model('ExamMark', examMarkSchema)
};
