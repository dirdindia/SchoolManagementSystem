const Joi = require('joi');
const { VALID_ROLES } = require('../../models/staff/JobOpening');

const createStaffSchema = Joi.object({
  role: Joi.string().valid(...VALID_ROLES).required(),
  name: Joi.string().min(2).max(100).trim().required(),
  dept: Joi.string().min(2).max(80).trim().required(),
  designation: Joi.string().allow('').max(120).trim().optional(),
  subject: Joi.string().allow('').max(120).trim().optional(),
  classes: Joi.string().allow('').max(120).trim().optional(),
  qualification: Joi.string().allow('').max(150).trim().optional(),
  experience: Joi.string().allow('').max(60).trim().optional(),
  phone: Joi.string().min(7).max(24).trim().required(),
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().required(),
  password: Joi.string().min(6).max(64).required(),
  empCode: Joi.string().min(3).max(24).trim().optional(),
  salaryGross: Joi.string().max(40).trim().default('₹55,000'),
  joiningDate: Joi.string().allow('').max(40).trim().optional(),
  policeVerified: Joi.string().valid('Verified', 'Pending (30-Day Grace)').default('Verified'),
  pocso: Joi.string().valid('Certified', 'Scheduled This Week').default('Certified'),
  forceReset: Joi.boolean().default(true)
});

const updateStaffAdminSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().optional(),
  dept: Joi.string().min(2).max(80).trim().optional(),
  designation: Joi.string().allow('').max(120).trim().optional(),
  subject: Joi.string().allow('').max(120).trim().optional(),
  classes: Joi.string().allow('').max(120).trim().optional(),
  qualification: Joi.string().allow('').max(150).trim().optional(),
  experience: Joi.string().allow('').max(60).trim().optional(),
  phone: Joi.string().min(7).max(24).trim().optional(),
  salaryGross: Joi.string().max(40).trim().optional(),
  joiningDate: Joi.string().allow('').max(40).trim().optional(),
  policeVerified: Joi.string().valid('Verified', 'Pending (30-Day Grace)').optional(),
  pocso: Joi.string().valid('Certified', 'Scheduled This Week').optional(),
  isActive: Joi.boolean().optional()
});

const resetPasswordSchema = Joi.object({
  password: Joi.string().min(6).max(64).required()
});

const updateMyProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().optional(),
  phone: Joi.string().min(7).max(24).trim().optional(),
  qualification: Joi.string().allow('').max(150).trim().optional(),
  experience: Joi.string().allow('').max(60).trim().optional(),
  avatar: Joi.string().allow('').max(500).trim().optional(),
  bio: Joi.string().allow('').max(500).trim().optional(),
  address: Joi.string().allow('').max(250).trim().optional(),
  emergencyContact: Joi.string().allow('').max(60).trim().optional(),
  bloodGroup: Joi.string().allow('').max(12).trim().optional(),
  dateOfBirth: Joi.string().allow('').max(30).trim().optional(),
  bankAccountHolder: Joi.string().allow('').max(100).trim().optional(),
  bankLast4: Joi.string().allow('').max(8).trim().optional(),
  panNumber: Joi.string().allow('').max(16).trim().optional(),
  aadhaarLast4: Joi.string().allow('').max(8).trim().optional(),
  newPassword: Joi.string().allow('').min(6).max(64).optional()
});

module.exports = {
  createStaffSchema,
  updateStaffAdminSchema,
  resetPasswordSchema,
  updateMyProfileSchema
};
