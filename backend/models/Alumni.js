const mongoose = require('mongoose');

const alumniSchema = new mongoose.Schema(
  {
    alumniCode: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Alumni name is required'],
      trim: true
    },
    batchYear: {
      type: String,
      required: [true, 'Passout batch year is required'],
      trim: true
    },
    stream: {
      type: String,
      enum: ['Science', 'Commerce', 'Humanities', 'General'],
      default: 'Science'
    },
    admissionNo: {
      type: String,
      trim: true,
      default: ''
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    currentRole: {
      type: String,
      trim: true,
      default: ''
    },
    companyOrCollege: {
      type: String,
      trim: true,
      default: ''
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ''
    },
    city: {
      type: String,
      trim: true,
      default: ''
    },
    mentorTrack: {
      type: String,
      trim: true,
      default: 'None'
    },
    isAvailableMentor: {
      type: Boolean,
      default: false
    },
    isVerified: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

alumniSchema.index({ batchYear: -1, createdAt: -1 });
alumniSchema.index({ isAvailableMentor: 1, batchYear: -1 });

const Alumni = mongoose.model('Alumni', alumniSchema);

module.exports = { Alumni };
