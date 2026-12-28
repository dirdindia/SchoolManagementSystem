const mongoose = require('mongoose');

const HOLIDAY_TYPES = ['Gazetted Holiday', 'Vacation', 'PTM', 'School Event'];

const financialYearSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    startDate: {
      type: String,
      required: true,
      trim: true
    },
    endDate: {
      type: String,
      required: true,
      trim: true
    },
    workingDays: {
      type: Number,
      default: 220,
      min: 1,
      max: 366
    },
    isActive: {
      type: Boolean,
      default: false
    },
    isLocked: {
      type: Boolean,
      default: false
    },
    notes: {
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

financialYearSchema.index({ isActive: 1, startDate: -1 });

const holidayEventSchema = new mongoose.Schema(
  {
    financialYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialYear',
      required: true,
      index: true
    },
    date: {
      type: String,
      required: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: HOLIDAY_TYPES,
      default: 'Gazetted Holiday'
    },
    wings: {
      type: String,
      trim: true,
      default: 'Campus Closed'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

holidayEventSchema.index({ financialYearId: 1, date: 1 });

module.exports = {
  FinancialYear: mongoose.model('FinancialYear', financialYearSchema),
  HolidayEvent: mongoose.model('HolidayEvent', holidayEventSchema),
  HOLIDAY_TYPES
};
