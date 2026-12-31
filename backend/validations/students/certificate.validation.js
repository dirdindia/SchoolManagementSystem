const Joi = require('joi');
const { CERTIFICATE_TYPES } = require('../../models/students/CertificateRequest');

const createCertificateRequestSchema = Joi.object({
  financialYearId: Joi.string().required(),
  certificateType: Joi.string().valid(...CERTIFICATE_TYPES).required(),
  purpose: Joi.string().trim().min(3).max(200).required(),
  lastAttendedDate: Joi.string().allow('').max(30).trim().optional(),
  destinationSchool: Joi.string().allow('').max(180).trim().optional(),
  remarks: Joi.string().allow('').max(400).trim().optional()
});

const reviewCertificateSchema = Joi.object({
  status: Joi.string().valid('Under Review', 'Approved & Issued', 'Rejected').required(),
  adminRemarks: Joi.string().allow('').max(400).trim().optional(),
  forceOverrideFeeNoc: Joi.boolean().optional()
});

module.exports = {
  createCertificateRequestSchema,
  reviewCertificateSchema
};
