const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

const examLoginSchema = Joi.object({
  identifier: Joi.string().trim().min(2).max(120).required(),
  password: Joi.string().min(4).max(100).required()
});

const examTermSchema = Joi.object({
  financialYearId: objectId.optional(),
  name: Joi.string().trim().min(2).max(100).required(),
  code: Joi.string().trim().min(2).max(20).required(),
  termType: Joi.string()
    .valid('Unit Test', 'Mid-Term', 'Annual', 'Pre-Board', 'Practical')
    .default('Mid-Term'),
  startDate: Joi.date().required(),
  endDate: Joi.date().min(Joi.ref('startDate')).required(),
  weightagePct: Joi.number().min(1).max(100).default(100),
  marksEntryOpen: Joi.boolean().default(true),
  admitCardReleased: Joi.boolean().default(false),
  requireFeeClearance: Joi.boolean().default(true),
  instructions: Joi.string().trim().max(1000).allow('').optional()
});

const examTermToggleSchema = Joi.object({
  marksEntryOpen: Joi.boolean().optional(),
  admitCardReleased: Joi.boolean().optional(),
  requireFeeClearance: Joi.boolean().optional(),
  isPublished: Joi.boolean().optional()
}).min(1);

const examScheduleSchema = Joi.object({
  financialYearId: objectId.optional(),
  examTermId: objectId.required(),
  classId: objectId.required(),
  subjectId: objectId.required(),
  examDate: Joi.date().required(),
  startTime: Joi.string().trim().max(12).default('09:00'),
  endTime: Joi.string().trim().max(12).default('12:00'),
  shift: Joi.string().valid('Morning', 'Afternoon').default('Morning'),
  maxMarks: Joi.number().min(1).max(500).default(100),
  passingMarks: Joi.number().min(0).max(500).default(33),
  practicalMaxMarks: Joi.number().min(0).max(200).default(0),
  roomHint: Joi.string().trim().max(100).allow('').optional()
});

const saveMarksSheetSchema = Joi.object({
  examScheduleId: objectId.required(),
  sectionName: Joi.string().trim().max(12).required(),
  entries: Joi.array()
    .items(
      Joi.object({
        studentId: objectId.required(),
        enrollmentId: objectId.required(),
        marksObtained: Joi.number().min(0).max(500).default(0),
        practicalMarks: Joi.number().min(0).max(200).default(0),
        isAbsent: Joi.boolean().default(false),
        remarks: Joi.string().trim().max(150).allow('').optional()
      })
    )
    .min(1)
    .max(200)
    .required()
});

const moderationSchema = Joi.object({
  examMarkIds: Joi.array().items(objectId).min(1).max(200).optional(),
  examScheduleId: objectId.optional(),
  studentId: objectId.optional(),
  graceMarks: Joi.number().min(0).max(25).required(),
  moderationNote: Joi.string().trim().min(2).max(200).required()
});

module.exports = {
  examLoginSchema,
  examTermSchema,
  examTermToggleSchema,
  examScheduleSchema,
  saveMarksSheetSchema,
  moderationSchema
};
