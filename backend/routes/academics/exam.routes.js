const express = require('express');
const {
  examLogin,
  getExamBootstrap,
  listExamTerms,
  createExamTerm,
  updateExamTerm,
  toggleExamTermState,
  deleteExamTerm,
  listExamSchedules,
  upsertExamSchedule,
  deleteExamSchedule,
  getMarksSheet,
  saveMarksSheet,
  applyGraceModeration,
  getMarksProgress,
  listAdmitCards,
  listExamResults,
  listExamNotifications,
  markExamNotificationRead,
  markAllExamNotificationsRead
} = require('../../controllers/academics/exam.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  examLoginSchema,
  examTermSchema,
  examTermToggleSchema,
  examScheduleSchema,
  saveMarksSheetSchema,
  moderationSchema
} = require('../../validations/academics/exam.validation');

const router = express.Router();
const examRoles = authorizeRoles('exam_controller', 'super_admin', 'admin', 'principal', 'coordinator');

router.post('/login', validate(examLoginSchema), examLogin);

router.use(protect, examRoles);
router.get('/bootstrap', getExamBootstrap);

router.get('/terms', listExamTerms);
router.post('/terms', validate(examTermSchema), createExamTerm);
router.put('/terms/:id', validate(examTermSchema), updateExamTerm);
router.patch('/terms/:id/toggle', validate(examTermToggleSchema), toggleExamTermState);
router.delete('/terms/:id', deleteExamTerm);

router.get('/schedules', listExamSchedules);
router.post('/schedules', validate(examScheduleSchema), upsertExamSchedule);
router.delete('/schedules/:id', deleteExamSchedule);

router.get('/marks-sheet', getMarksSheet);
router.post('/marks-sheet', validate(saveMarksSheetSchema), saveMarksSheet);
router.post('/moderation', validate(moderationSchema), applyGraceModeration);
router.get('/marks-progress', getMarksProgress);

router.get('/admit-cards', listAdmitCards);
router.get('/results', listExamResults);

router.get('/notifications', listExamNotifications);
router.patch('/notifications/read-all', markAllExamNotificationsRead);
router.patch('/notifications/:id/read', markExamNotificationRead);

module.exports = router;
