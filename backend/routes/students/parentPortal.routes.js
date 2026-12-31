const express = require('express');
const {
  parentLogin,
  changeParentPassword,
  getParentPortalProfile,
  getParentFamilySummary,
  listParentNotifications
} = require('../../controllers/students/parentPortal.controller');
const {
  listChildMessagesForParent,
  createChildMessageThread,
  replyChildMessageThread
} = require('../../controllers/students/parentMessage.controller');
const {
  updateStudentProfile,
  getStudentAcademics,
  getStudentFees,
  createStudentFeeOrder,
  verifyStudentFeePayment,
  listStudentNotices,
  getStudentGradingScales,
  getStudentExams,
  listStudentLeaves,
  submitStudentLeave,
  cancelStudentLeave,
  markStudentNotificationRead,
  markAllStudentNotificationsRead,
  getStudentAttendance,
  getStudentHomework
} = require('../../controllers/students/studentPortal.controller');
const {
  listMyCertificates,
  submitCertificateRequest,
  cancelMyCertificateRequest
} = require('../../controllers/students/certificate.controller');
const {
  getStudentHousesAndClubs,
  toggleStudentClubMembership
} = require('../../controllers/academics/clubActivity.controller');
const { protectParent } = require('../../middleware/parentAuth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  studentLoginSchema,
  studentChangePasswordSchema,
  studentLeaveSchema,
  updateStudentProfileSchema,
  createFeeOrderSchema,
  verifyFeePaymentSchema
} = require('../../validations/students/studentPortal.validation');
const { createCertificateRequestSchema } = require('../../validations/students/certificate.validation');
const {
  createParentThreadSchema,
  replyParentThreadSchema
} = require('../../validations/students/parentMessage.validation');
const {
  listMyGrievances,
  submitGrievance,
  withdrawGrievance
} = require('../../controllers/students/parentGrievance.controller');
const { createGrievanceSchema } = require('../../validations/students/parentGrievance.validation');

const router = express.Router();

router.post('/login', validate(studentLoginSchema), parentLogin);

router.use(protectParent);
router.get('/me', getParentPortalProfile);
router.get('/family-summary', getParentFamilySummary);
router.post('/change-password', validate(studentChangePasswordSchema), changeParentPassword);
router.put('/profile', validate(updateStudentProfileSchema), updateStudentProfile);
router.get('/academics', getStudentAcademics);
router.get('/fees', getStudentFees);
router.post('/fees/create-order', validate(createFeeOrderSchema), createStudentFeeOrder);
router.post('/fees/verify-pay', validate(verifyFeePaymentSchema), verifyStudentFeePayment);
router.get('/notices', listStudentNotices);
router.get('/grading', getStudentGradingScales);
router.get('/exams', getStudentExams);
router.get('/leaves', listStudentLeaves);
router.post('/leaves', validate(studentLeaveSchema), submitStudentLeave);
router.delete('/leaves/:id', cancelStudentLeave);
router.get('/certificates', listMyCertificates);
router.post('/certificates', validate(createCertificateRequestSchema), submitCertificateRequest);
router.delete('/certificates/:id', cancelMyCertificateRequest);
router.get('/notifications', listParentNotifications);
router.patch('/notifications/read-all', markAllStudentNotificationsRead);
router.patch('/notifications/:id/read', markStudentNotificationRead);
router.get('/attendance', getStudentAttendance);
router.get('/homework', getStudentHomework);
router.get('/houses-clubs', getStudentHousesAndClubs);
router.post('/clubs/:id/toggle', toggleStudentClubMembership);
router.get('/messages', listChildMessagesForParent);
router.post('/messages', validate(createParentThreadSchema), createChildMessageThread);
router.post('/messages/:id/reply', validate(replyParentThreadSchema), replyChildMessageThread);
router.get('/grievances', listMyGrievances);
router.post('/grievances', validate(createGrievanceSchema), submitGrievance);
router.delete('/grievances/:id', withdrawGrievance);

module.exports = router;
