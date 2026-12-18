const mongoose = require('mongoose');

const houseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true, default: 'Indigo' },
    motto: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const academicMetaSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'MAIN_ACADEMIC_META',
      unique: true
    },
    houses: {
      type: [houseSchema],
      default: []
    },
    categories: {
      type: [String],
      default: []
    },
    roomsSummary: {
      type: String,
      trim: true,
      default: '112 Smart Classrooms • 6 Science/CS/ATL Labs • 1,200-Seat Auditorium • Library Pods'
    },
    scheduleSummary: {
      type: String,
      trim: true,
      default: '8 Periods (40 mins each) • Assembly 8:00 AM • Winter Shift 8:30 AM'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true }
);

const AcademicMeta = mongoose.model('AcademicMeta', academicMetaSchema);

module.exports = { AcademicMeta };
