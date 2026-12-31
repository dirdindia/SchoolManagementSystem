const Joi = require('joi');
const { VALID_ROLES } = require('../../models/staff/JobOpening');

const submitApplicationSchema = Joi.object({
  role: Joi.string().valid(...VALID_ROLES).required(),
  fullName: Joi.string().min(2).max(100).trim().required(),
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().required(),
  phone: Joi.string().min(7).max(24).trim().required(),
  qualification: Joi.string().min(2).max(150).trim().required(),
  experience: Joi.string().max(60).trim().default('2 - 5 Years'),
  specialization: Joi.string().allow('').max(150).trim().optional(),
  noticePeriod: Joi.string().max(60).trim().default('Immediate / 15 Days'),
  resumeFileName: Joi.string().allow('').max(180).trim().optional(),
  resumeLink: Joi.string().allow('').max(300).trim().optional(),
  coverNote: Joi.string().allow('').max(1000).trim().optional(),
  consentVerified: Joi.boolean().valid(true).required().messages({
    'any.only': 'Compliance verification consent is required.'
  })
});

const updateStageSchema = Joi.object({
  status: Joi.string().valid('Pending', 'Interview Scheduled', 'Mock Test / Evaluation', 'Rejected').required(),
  interviewType: Joi.string().valid('Online', 'Offline').default('Offline'),
  meetingLink: Joi.string().allow('').max(300).trim().optional(),
  interviewVenue: Joi.string().allow('').max(200).trim().optional(),
  interviewDate: Joi.string().allow('').max(80).trim().optional(),
  interviewMode: Joi.string().valid('In-Person Demo', 'Skill / Mock Test', 'Online Video', 'Panel Interview').optional(),
  mockTestScore: Joi.number().min(0).max(100).allow(null).optional(),
  interviewerRemarks: Joi.string().allow('').max(600).trim().optional()
});

const trackApplicationSchema = Joi.object({
  applicationId: Joi.string().min(4).max(32).uppercase().trim().required(),
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().required()
});

const approveApplicationSchema = Joi.object({
  fullName: Joi.string().min(2).max(100).trim().optional(),
  phone: Joi.string().min(7).max(24).trim().optional(),
  qualification: Joi.string().min(2).max(150).trim().optional(),
  experience: Joi.string().max(60).trim().optional(),
  assignedDept: Joi.string().max(80).trim().optional(),
  assignedDesignation: Joi.string().allow('').max(120).trim().optional(),
  assignedSubject: Joi.string().allow('').max(120).trim().optional(),
  assignedClasses: Joi.string().allow('').max(120).trim().optional(),
  salaryGross: Joi.string().max(40).trim().optional(),
  joiningDate: Joi.string().allow('').max(40).trim().optional(),
  policeVerified: Joi.string().valid('Verified', 'Pending (30-Day Grace)').default('Verified'),
  pocso: Joi.string().valid('Certified', 'Scheduled This Week').default('Certified'),
  officialEmail: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().optional(),
  password: Joi.string().min(6).max(64).required(),
  empCode: Joi.string().min(3).max(24).trim().optional(),
  mockTestScore: Joi.number().min(0).max(100).allow(null).optional(),
  interviewerRemarks: Joi.string().allow('').max(600).trim().optional(),
  decrementOpening: Joi.boolean().default(true)
});

module.exports = {
  submitApplicationSchema,
  updateStageSchema,
  trackApplicationSchema,
  approveApplicationSchema
};
