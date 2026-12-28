const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

const createStudentSchema = Joi.object({
  financialYearId: objectId.required(),
  admissionNo: Joi.string().trim().min(3).max(30).uppercase().allow('').optional(),
  name: Joi.string().trim().min(2).max(100).required(),
  gender: Joi.string().valid('Male', 'Female', 'Other').default('Male'),
  dob: Joi.string().trim().max(30).allow('').default(''),
  bloodGroup: Joi.string().trim().max(12).allow('').default(''),
  apaarId: Joi.string().trim().max(30).allow('').default(''),
  house: Joi.string().trim().max(50).allow('').default(''),
  category: Joi.string().trim().max(50).allow('').default('General'),
  guardianName: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().min(7).max(24).required(),
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().allow('').default(''),
  address: Joi.string().trim().max(240).allow('').default(''),
  transportMode: Joi.string().trim().max(80).allow('').default('Self Drop'),
  transportSlabName: Joi.string().trim().max(80).allow('').default(''),
  classId: objectId.required(),
  sectionName: Joi.string().trim().min(1).max(30).uppercase().required(),
  rollNo: Joi.number().integer().min(1).max(999).optional(),
  feeStatus: Joi.string().valid('Pending', 'Partial', 'Paid').default('Pending')
});

const updateStudentSchema = Joi.object({
  financialYearId: objectId.required(),
  name: Joi.string().trim().min(2).max(100).required(),
  gender: Joi.string().valid('Male', 'Female', 'Other').default('Male'),
  dob: Joi.string().trim().max(30).allow('').default(''),
  bloodGroup: Joi.string().trim().max(12).allow('').default(''),
  apaarId: Joi.string().trim().max(30).allow('').default(''),
  house: Joi.string().trim().max(50).allow('').default(''),
  category: Joi.string().trim().max(50).allow('').default('General'),
  guardianName: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().min(7).max(24).required(),
  email: Joi.string().email({ tlds: { allow: false } }).lowercase().trim().allow('').default(''),
  address: Joi.string().trim().max(240).allow('').default(''),
  transportMode: Joi.string().trim().max(80).allow('').default('Self Drop'),
  transportSlabName: Joi.string().trim().max(80).allow('').default(''),
  classId: objectId.required(),
  sectionName: Joi.string().trim().min(1).max(30).uppercase().required(),
  rollNo: Joi.number().integer().min(1).max(999).optional(),
  feeStatus: Joi.string().valid('Pending', 'Partial', 'Paid').default('Pending'),
  status: Joi.string().valid('Active', 'TC Issued', 'Passout / Alumni', 'Inactive').optional()
});

module.exports = {
  createStudentSchema,
  updateStudentSchema
};
