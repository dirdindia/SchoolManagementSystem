const Joi = require('joi');

const reviewStaffLeaveSchema = Joi.object({
  status: Joi.string().valid('Level 1 Verified', 'Approved', 'Rejected').required(),
  remarks: Joi.string().allow('').max(300).trim().optional(),
  forceBypassLevel1: Joi.boolean().optional().default(false)
});

module.exports = {
  reviewStaffLeaveSchema
};
