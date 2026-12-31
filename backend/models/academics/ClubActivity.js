const mongoose = require('mongoose');

const POINT_CATEGORIES = ['Academic', 'Sports', 'Cultural', 'Discipline', 'Community'];
const CLUB_CATEGORIES = ['STEM', 'Arts & Culture', 'Sports', 'Literary', 'Social Service'];

const housePointEntrySchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true
    },
    houseName: {
      type: String,
      required: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: POINT_CATEGORIES,
      default: 'Academic'
    },
    points: {
      type: Number,
      required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null
    },
    studentName: {
      type: String,
      trim: true,
      default: ''
    },
    awardedDate: {
      type: String,
      trim: true,
      default: () => new Date().toISOString().slice(0, 10)
    },
    awardedByName: {
      type: String,
      trim: true,
      default: ''
    },
    awardedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    remarks: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

housePointEntrySchema.index({ financialYearId: 1, houseName: 1, createdAt: -1 });

const clubMemberSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    studentName: {
      type: String,
      trim: true,
      default: ''
    },
    admissionNo: {
      type: String,
      trim: true,
      default: ''
    },
    classLabel: {
      type: String,
      trim: true,
      default: ''
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const schoolClubSchema = new mongoose.Schema(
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
    category: {
      type: String,
      enum: CLUB_CATEGORIES,
      default: 'STEM'
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    schedule: {
      type: String,
      trim: true,
      default: 'Every Friday • 2:30 PM'
    },
    venue: {
      type: String,
      trim: true,
      default: 'Activity Hall'
    },
    mentorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    mentorName: {
      type: String,
      trim: true,
      default: ''
    },
    maxMembers: {
      type: Number,
      default: 40,
      min: 5,
      max: 250
    },
    members: {
      type: [clubMemberSchema],
      default: []
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

schoolClubSchema.index({ financialYearId: 1, name: 1 }, { unique: true });

module.exports = {
  HousePointEntry: mongoose.model('HousePointEntry', housePointEntrySchema),
  SchoolClub: mongoose.model('SchoolClub', schoolClubSchema),
  POINT_CATEGORIES,
  CLUB_CATEGORIES
};
