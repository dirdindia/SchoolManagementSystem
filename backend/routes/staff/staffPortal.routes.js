const express = require('express');
const {
  staffLogin,
  getStaffPortalMe,
  getStaffTimetable,
  getClassAttendance,
  saveClassAttendance,
  listHomework,
  createHomework,
  deleteHomework,
  listStudentLeavesForStaff,
  reviewStudentLeave,
  getMySalaryPayouts,
  listStaffNotices,
  changeStaffPassword,
  updateStaffProfile,
  listMyLeaves,
  submitMyLeave,
  cancelMyLeave
} = require('../../controllers/staff/staffPortal.controller');
const {
  getTeacherHousesAndClubs,
  awardHousePoints,
  deleteHousePointEntry,
  createSchoolClub,
  deleteSchoolClub
} = require('../../controllers/academics/clubActivity.controller');
const {
  listParentMessagesForStaff,
  replyParentMessageForStaff
} = require('../../controllers/students/parentMessage.controller');
const {
  getTeacherGradebookData,
  saveTeacherGradebookMarks
} = require('../../controllers/academics/exam.controller');
const { saveMarksSheetSchema } = require('../../validations/academics/exam.validation');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  awardHousePointsSchema,
  createClubSchema
} = require('../../validations/academics/clubActivity.validation');
const { replyParentThreadSchema } = require('../../validations/students/parentMessage.validation');
const {
  staffLoginSchema,
  saveAttendanceSchema,
  createHomeworkSchema,
  reviewLeaveSchema,
  staffChangePasswordSchema,
  staffLeaveSchema,
  updateStaffProfileSchema
} = require('../../validations/staff/staffPortal.validation');

const router = express.Router();
const staffRoles = authorizeRoles('teacher', 'principal', 'coordinator', 'super_admin', 'admin');

router.post('/login', validate(staffLoginSchema), staffLogin);

router.use(protect, staffRoles);
router.get('/me', getStaffPortalMe);
router.get('/timetable', getStaffTimetable);
router.get('/attendance', getClassAttendance);
router.post('/attendance', validate(saveAttendanceSchema), saveClassAttendance);
router.get('/homework', listHomework);
router.post('/homework', validate(createHomeworkSchema), createHomework);
router.delete('/homework/:id', deleteHomework);
router.get('/leaves', listStudentLeavesForStaff);
router.patch('/leaves/:id', validate(reviewLeaveSchema), reviewStudentLeave);
router.get('/salary', getMySalaryPayouts);
router.get('/notices', listStaffNotices);
router.put('/profile', validate(updateStaffProfileSchema), updateStaffProfile);
router.post('/change-password', validate(staffChangePasswordSchema), changeStaffPassword);
router.get('/my-leaves', listMyLeaves);
router.post('/my-leaves', validate(staffLeaveSchema), submitMyLeave);
router.delete('/my-leaves/:id', cancelMyLeave);
router.get('/houses-clubs', getTeacherHousesAndClubs);
router.post('/house-points', validate(awardHousePointsSchema), awardHousePoints);
router.delete('/house-points/:id', deleteHousePointEntry);
router.post('/clubs', validate(createClubSchema), createSchoolClub);
router.delete('/clubs/:id', deleteSchoolClub);
router.get('/parent-messages', listParentMessagesForStaff);
router.post('/parent-messages/:id/reply', validate(replyParentThreadSchema), replyParentMessageForStaff);
router.get('/gradebook', getTeacherGradebookData);
router.post('/gradebook', validate(saveMarksSheetSchema), saveTeacherGradebookMarks);

module.exports = router;
