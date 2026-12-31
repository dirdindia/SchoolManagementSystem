const Joi = require('joi');

const studentLoginSchema = Joi.object({
  identifier: Joi.string().trim().required().messages({
    'any.required': 'Mobile number or Email is required',
    'string.empty': 'Mobile number or Email is required'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
    'string.empty': 'Password is required'
  }),
  studentId: Joi.string().allow('').optional()
});

const studentChangePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).max(64).required().messages({
    'string.min': 'New password must be at least 6 characters'
  })
});

const studentLeaveSchema = Joi.object({
  financialYearId: Joi.string().required(),
  fromDate: Joi.string().trim().required(),
  toDate: Joi.string().trim().required(),
  leaveType: Joi.string().valid('Medical', 'Family', 'Personal', 'Other').default('Medical'),
  reason: Joi.string().trim().min(3).max(500).required()
});

const updateStudentProfileSchema = Joi.object({
  gender: Joi.string().valid('Male', 'Female', 'Other').optional(),
  dob: Joi.string().allow('').max(30).trim().optional(),
  bloodGroup: Joi.string().allow('').max(12).trim().optional(),
  nationality: Joi.string().allow('').max(40).trim().optional(),
  religion: Joi.string().allow('').max(40).trim().optional(),
  motherTongue: Joi.string().allow('').max(40).trim().optional(),
  aadhaarLast4: Joi.string().allow('').max(16).trim().optional(),
  previousSchool: Joi.string().allow('').max(150).trim().optional(),
  medicalConditions: Joi.string().allow('').max(300).trim().optional(),
  allergies: Joi.string().allow('').max(200).trim().optional(),
  heightCm: Joi.string().allow('').max(20).trim().optional(),
  weightKg: Joi.string().allow('').max(20).trim().optional(),

  guardianName: Joi.string().min(2).max(100).trim().optional(),
  guardianRelation: Joi.string().allow('').max(40).trim().optional(),
  fatherName: Joi.string().allow('').max(100).trim().optional(),
  fatherPhone: Joi.string().allow('').max(24).trim().optional(),
  fatherOccupation: Joi.string().allow('').max(80).trim().optional(),
  motherName: Joi.string().allow('').max(100).trim().optional(),
  motherPhone: Joi.string().allow('').max(24).trim().optional(),
  motherOccupation: Joi.string().allow('').max(80).trim().optional(),
  phone: Joi.string().min(7).max(24).trim().optional(),
  alternatePhone: Joi.string().allow('').max(24).trim().optional(),
  email: Joi.string().allow('').email({ tlds: { allow: false } }).lowercase().trim().optional(),

  address: Joi.string().allow('').max(300).trim().optional(),
  city: Joi.string().allow('').max(80).trim().optional(),
  state: Joi.string().allow('').max(80).trim().optional(),
  pinCode: Joi.string().allow('').max(12).trim().optional(),
  permanentAddress: Joi.string().allow('').max(300).trim().optional(),
  emergencyContactName: Joi.string().allow('').max(100).trim().optional(),
  emergencyContactPhone: Joi.string().allow('').max(24).trim().optional()
});

const createFeeOrderSchema = Joi.object({
  financialYearId: Joi.string().required(),
  periodLabels: Joi.array().items(Joi.string().trim().min(1)).min(1).required()
});

const verifyFeePaymentSchema = Joi.object({
  financialYearId: Joi.string().required(),
  periodLabels: Joi.array().items(Joi.string().trim().min(1)).min(1).required(),
  orderId: Joi.string().trim().required(),
  orderToken: Joi.string().trim().required(),
  paymentMode: Joi.string().valid('UPI', 'Card', 'NetBanking').default('UPI'),
  paymentDetailsLabel: Joi.string().allow('').max(120).trim().optional(),
  gatewayPaymentId: Joi.string().allow('').max(120).trim().optional()
});

module.exports = {
  studentLoginSchema,
  studentChangePasswordSchema,
  studentLeaveSchema,
  updateStudentProfileSchema,
  createFeeOrderSchema,
  verifyFeePaymentSchema
};
