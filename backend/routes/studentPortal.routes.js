const express = require('express');
const {
  studentLogin,
  changeStudentPassword,
  getStudentPortalProfile,
  getStudentAcademics,
  getStudentFees,
  listStudentNotices,
  getStudentGradingScales,
  listStudentLeaves,
  submitStudentLeave,
  listStudentNotifications,
  markStudentNotificationRead,
  markAllStudentNotificationsRead
} = require('../controllers/studentPortal.controller');
const { protectStudent } = require('../middleware/studentAuth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  studentLoginSchema,
  studentChangePasswordSchema,
  studentLeaveSchema
} = require('../validations/studentPortal.validation');

const router = express.Router();

router.post('/login', validate(studentLoginSchema), studentLogin);

router.use(protectStudent);
router.post('/change-password', validate(studentChangePasswordSchema), changeStudentPassword);
router.get('/me', getStudentPortalProfile);
router.get('/academics', getStudentAcademics);
router.get('/fees', getStudentFees);
router.get('/notices', listStudentNotices);
router.get('/grading', getStudentGradingScales);
router.get('/leaves', listStudentLeaves);
router.post('/leaves', validate(studentLeaveSchema), submitStudentLeave);
router.get('/notifications', listStudentNotifications);
router.patch('/notifications/read-all', markAllStudentNotificationsRead);
router.patch('/notifications/:id/read', markStudentNotificationRead);

module.exports = router;
