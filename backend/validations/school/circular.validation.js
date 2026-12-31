const Joi = require('joi');
const { CIRCULAR_CATEGORIES } = require('../../models/school/Circular');

const circularBodySchema = Joi.object({
  title: Joi.string().min(3).max(180).trim().required(),
  description: Joi.string().min(5).max(2000).trim().required(),
  category: Joi.string().valid(...CIRCULAR_CATEGORIES).default('General'),
  audience: Joi.string()
    .valid('All', 'Parents & Students', 'Teachers & Staff', 'Public & Parents')
    .default('All'),
  noticeDate: Joi.string().min(4).max(30).trim().optional(),
  isUrgent: Joi.boolean().default(false),
  showOnWebsite: Joi.boolean().default(true),
  status: Joi.string().valid('Published', 'Draft', 'Archived').default('Published')
});

module.exports = { circularBodySchema };
