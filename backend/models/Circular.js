const mongoose = require('mongoose');

const CIRCULAR_CATEGORIES = [
  'General',
  'Admissions',
  'Academic',
  'Events',
  'Sports',
  'Holiday'
];

const circularSchema = new mongoose.Schema(
  {
    circularNo: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: [true, 'Circular title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Circular description is required'],
      trim: true
    },
    category: {
      type: String,
      enum: CIRCULAR_CATEGORIES,
      default: 'General'
    },
    audience: {
      type: String,
      enum: ['All', 'Parents & Students', 'Teachers & Staff', 'Public & Parents'],
      default: 'All'
    },
    noticeDate: {
      type: String,
      required: true,
      trim: true
    },
    isUrgent: {
      type: Boolean,
      default: false
    },
    showOnWebsite: {
      type: Boolean,
      default: true
    },
    status: {
      type: String,
      enum: ['Published', 'Draft', 'Archived'],
      default: 'Published'
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true }
);

circularSchema.index({ status: 1, showOnWebsite: 1, createdAt: -1 });
circularSchema.index({ category: 1, status: 1 });

const Circular = mongoose.model('Circular', circularSchema);

module.exports = { Circular, CIRCULAR_CATEGORIES };
