const Joi = require('joi');

const optionalStr = (max = 200) => Joi.string().allow('').max(max).trim().optional();
const optionalImage = () => Joi.string().allow('').max(3000000).trim().optional();

const updateSchoolProfileSchema = Joi.object({
  name: Joi.string().min(2).max(150).trim().required(),
  shortName: optionalStr(60),
  schoolCode: optionalStr(30),
  tagline: optionalStr(220),
  board: optionalStr(60),
  affiliationNo: optionalStr(40),
  affiliationValidUpto: optionalStr(30),
  udiseCode: optionalStr(40),
  established: optionalStr(12),
  schoolType: optionalStr(80),
  medium: optionalStr(100),
  classesOffered: optionalStr(120),
  shiftPattern: optionalStr(80),

  trustName: optionalStr(160),
  trustRegNo: optionalStr(80),
  panNumber: optionalStr(20),
  gstin: optionalStr(30),
  fireNocNo: optionalStr(60),
  fireNocExpiry: optionalStr(30),
  rteQuotaStatus: optionalStr(80),

  address: optionalStr(220),
  city: optionalStr(80),
  state: optionalStr(80),
  pinCode: optionalStr(16),
  geoLocation: optionalStr(80),
  phone: optionalStr(60),
  admissionHelpline: optionalStr(40),
  infirmaryHotline: optionalStr(40),
  email: Joi.string().allow('').email({ tlds: { allow: false } }).lowercase().trim().optional(),
  admissionsEmail: Joi.string().allow('').email({ tlds: { allow: false } }).lowercase().trim().optional(),
  supportEmail: Joi.string().allow('').email({ tlds: { allow: false } }).lowercase().trim().optional(),
  website: optionalStr(180),
  timings: optionalStr(120),

  principalName: optionalStr(100),
  principalQualification: optionalStr(180),
  vicePrincipalName: optionalStr(100),
  logoUrl: optionalImage(),
  signatureUrl: optionalImage(),
  sealUrl: optionalImage(),
  brandAccent: optionalStr(20),

  motto: optionalStr(200),
  vision: optionalStr(600),
  mission: optionalStr(600),
  youtube: optionalStr(180),
  instagram: optionalStr(100),
  linkedin: optionalStr(180)
});

module.exports = {
  updateSchoolProfileSchema
};
