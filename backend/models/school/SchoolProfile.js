const mongoose = require('mongoose');

const schoolProfileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      unique: true,
      default: 'MAIN_SCHOOL'
    },
    // 1. Identity & Board
    name: { type: String, required: true, trim: true },
    shortName: { type: String, default: 'GIS New Delhi', trim: true },
    schoolCode: { type: String, default: '27418', trim: true },
    tagline: { type: String, default: '', trim: true },
    board: { type: String, default: 'CBSE', trim: true },
    affiliationNo: { type: String, default: '2130849', trim: true },
    affiliationValidUpto: { type: String, default: '2030-03-31', trim: true },
    udiseCode: { type: String, default: '', trim: true },
    established: { type: String, default: '1998', trim: true },
    schoolType: { type: String, default: 'Day + Residential Boarding', trim: true },
    medium: { type: String, default: 'English (Bilingual Notice Support)', trim: true },
    classesOffered: { type: String, default: 'Pre-Primary (Nursery) to Class XII', trim: true },
    shiftPattern: { type: String, default: 'Single Morning Shift', trim: true },

    // 2. Trust & Statutory
    trustName: { type: String, default: '', trim: true },
    trustRegNo: { type: String, default: '', trim: true },
    panNumber: { type: String, default: '', uppercase: true, trim: true },
    gstin: { type: String, default: '', uppercase: true, trim: true },
    fireNocNo: { type: String, default: '', trim: true },
    fireNocExpiry: { type: String, default: '', trim: true },
    rteQuotaStatus: { type: String, default: '25% RTE/EWS Compliant', trim: true },

    // 3. Campus & Contacts
    address: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    pinCode: { type: String, default: '', trim: true },
    geoLocation: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    admissionHelpline: { type: String, default: '', trim: true },
    infirmaryHotline: { type: String, default: '', trim: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    admissionsEmail: { type: String, default: '', lowercase: true, trim: true },
    supportEmail: { type: String, default: '', lowercase: true, trim: true },
    website: { type: String, default: '', trim: true },
    timings: { type: String, default: '', trim: true },

    // 4. Leadership, Signatures & Branding
    principalName: { type: String, default: '', trim: true },
    principalQualification: { type: String, default: '', trim: true },
    vicePrincipalName: { type: String, default: '', trim: true },
    logoUrl: { type: String, default: '/school-logo.svg' },
    signatureUrl: { type: String, default: '' },
    sealUrl: { type: String, default: '' },
    brandAccent: { type: String, default: '#0D9488', trim: true },

    // 5. Vision, Mission & Socials
    motto: { type: String, default: '', trim: true },
    vision: { type: String, default: '', trim: true },
    mission: { type: String, default: '', trim: true },
    youtube: { type: String, default: '', trim: true },
    instagram: { type: String, default: '', trim: true },
    linkedin: { type: String, default: '', trim: true },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = {
  SchoolProfile: mongoose.model('SchoolProfile', schoolProfileSchema)
};
