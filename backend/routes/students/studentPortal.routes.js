const express = require('express');
const {
  studentLogin,
  changeStudentPassword,
  updateStudentProfile,
  getStudentPortalProfile,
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
  listStudentNotifications,
  markStudentNotificationRead,
  markAllStudentNotificationsRead,
  getStudentAttendance,
  getStudentHomework
} = require('../../controllers/students/studentPortal.controller');
const { protectStudent } = require('../../middleware/studentAuth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  studentLoginSchema,
  studentChangePasswordSchema,
  studentLeaveSchema,
  updateStudentProfileSchema,
  createFeeOrderSchema,
  verifyFeePaymentSchema
} = require('../../validations/students/studentPortal.validation');
const {
  listMyCertificates,
  submitCertificateRequest,
  cancelMyCertificateRequest
} = require('../../controllers/students/certificate.controller');
const {
  getStudentHousesAndClubs,
  toggleStudentClubMembership
} = require('../../controllers/academics/clubActivity.controller');
const { createCertificateRequestSchema } = require('../../validations/students/certificate.validation');

const router = express.Router();

router.post('/login', validate(studentLoginSchema), studentLogin);

router.use(protectStudent);
router.post('/change-password', validate(studentChangePasswordSchema), changeStudentPassword);
router.get('/me', getStudentPortalProfile);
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
router.get('/notifications', listStudentNotifications);
router.patch('/notifications/read-all', markAllStudentNotificationsRead);
router.patch('/notifications/:id/read', markStudentNotificationRead);
router.get('/attendance', getStudentAttendance);
router.get('/homework', getStudentHomework);
router.get('/houses-clubs', getStudentHousesAndClubs);
router.post('/clubs/:id/toggle', toggleStudentClubMembership);

module.exports = router;
