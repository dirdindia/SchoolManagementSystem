const Joi = require('joi');

const WINGS = ['Pre-Primary', 'Primary', 'Middle', 'Secondary', 'Senior Secondary'];

const sectionItemSchema = Joi.object({
  _id: Joi.string().optional(),
  name: Joi.string().min(1).max(30).trim().required(),
  capacity: Joi.number().integer().min(1).max(200).default(40),
  strength: Joi.number().integer().min(0).max(250).default(0),
  roomNo: Joi.string().allow('').max(30).trim().optional(),
  classTeacher: Joi.string().allow('').max(80).trim().optional()
});

const objectId = Joi.string().hex().length(24);

const createClassSchema = Joi.object({
  name: Joi.string().min(1).max(40).trim().required(),
  code: Joi.string().min(2).max(20).trim().uppercase().required(),
  wing: Joi.string().valid(...WINGS).required(),
  order: Joi.number().integer().min(0).max(100).optional(),
  sections: Joi.array().items(sectionItemSchema).min(1).required(),
  streams: Joi.array().items(Joi.string().trim().max(50)).optional(),
  subjects: Joi.array().items(objectId).optional(),
  isActive: Joi.boolean().optional()
});

const updateClassSchema = Joi.object({
  name: Joi.string().min(1).max(40).trim().optional(),
  code: Joi.string().min(2).max(20).trim().uppercase().optional(),
  wing: Joi.string().valid(...WINGS).optional(),
  order: Joi.number().integer().min(0).max(100).optional(),
  sections: Joi.array().items(sectionItemSchema).min(1).optional(),
  streams: Joi.array().items(Joi.string().trim().max(50)).optional(),
  subjects: Joi.array().items(objectId).optional(),
  isActive: Joi.boolean().optional()
});

const subjectSchema = Joi.object({
  code: Joi.string().min(2).max(20).trim().uppercase().required(),
  name: Joi.string().min(2).max(100).trim().required(),
  wing: Joi.string().allow('').max(40).trim().optional(),
  type: Joi.string().min(2).max(40).trim().default('Compulsory'),
  periodsPerWeek: Joi.number().integer().min(1).max(20).default(5),
  practicalInfo: Joi.string().allow('').max(50).trim().optional(),
  classIds: Joi.array().items(objectId).optional(),
  isActive: Joi.boolean().optional()
});

const updateMetaSchema = Joi.object({
  houses: Joi.array().items(
    Joi.object({
      name: Joi.string().min(1).max(40).trim().required(),
      color: Joi.string().min(2).max(25).trim().required(),
      motto: Joi.string().allow('').max(80).trim().optional()
    })
  ).min(1).required(),
  categories: Joi.array().items(Joi.string().min(1).max(60).trim()).min(1).required(),
  roomsSummary: Joi.string().allow('').max(300).trim().optional(),
  scheduleSummary: Joi.string().allow('').max(300).trim().optional()
});

const allocationBodySchema = Joi.object({
  financialYearId: objectId.required(),
  classId: objectId.required(),
  sectionName: Joi.string().min(1).max(30).trim().uppercase().required(),
  classTeacherId: objectId.allow('', null).optional(),
  subjectTeachers: Joi.array().items(
    Joi.object({
      subjectId: objectId.required(),
      teacherId: objectId.allow('', null).optional(),
      periodsPerWeek: Joi.number().integer().min(0).max(40).default(5)
    })
  ).default([])
});

const copyAllocationsSchema = Joi.object({
  sourceFinancialYearId: objectId.required(),
  targetFinancialYearId: objectId.required()
});

module.exports = {
  createClassSchema,
  updateClassSchema,
  subjectSchema,
  updateMetaSchema,
  allocationBodySchema,
  copyAllocationsSchema
};
