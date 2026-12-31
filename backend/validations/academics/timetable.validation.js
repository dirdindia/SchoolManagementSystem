const Joi = require('joi');
const { WEEK_DAYS } = require('../../models/academics/ClassTimetable');

const objectId = Joi.string().hex().length(24);

const periodScheduleBodySchema = Joi.object({
  financialYearId: objectId.required(),
  days: Joi.array().items(Joi.string().valid(...WEEK_DAYS)).min(1).default(WEEK_DAYS),
  slots: Joi.array()
    .items(
      Joi.object({
        slotNo: Joi.number().integer().min(1).max(15).required(),
        label: Joi.string().trim().min(1).max(40).required(),
        startTime: Joi.string().trim().min(3).max(20).required(),
        endTime: Joi.string().trim().min(3).max(20).required(),
        isBreak: Joi.boolean().default(false)
      })
    )
    .min(1)
    .required()
});

const sectionTimetableBodySchema = Joi.object({
  financialYearId: objectId.required(),
  classId: objectId.required(),
  sectionName: Joi.string().trim().min(1).max(30).uppercase().required(),
  entries: Joi.array()
    .items(
      Joi.object({
        day: Joi.string().valid(...WEEK_DAYS).required(),
        slotNo: Joi.number().integer().min(1).max(15).required(),
        subjectId: objectId.required(),
        teacherId: objectId.allow('', null).optional()
      })
    )
    .default([])
});

module.exports = {
  periodScheduleBodySchema,
  sectionTimetableBodySchema
};
