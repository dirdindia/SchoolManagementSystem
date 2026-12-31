const express = require('express');
const {
  listStudents,
  createStudentAdmission,
  getStudentById,
  updateStudent,
  deleteStudentEnrollment,
  promoteStudentsRollover
} = require('../../controllers/students/student.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  createStudentSchema,
  updateStudentSchema,
  promoteStudentsSchema
} = require('../../validations/students/student.validation');

const router = express.Router();
const viewRoles = authorizeRoles(
  'super_admin',
  'admin',
  'principal',
  'coordinator',
  'teacher',
  'accountant',
  'reception'
);
const writeRoles = authorizeRoles('super_admin', 'admin', 'principal', 'reception');

router.get('/', protect, viewRoles, listStudents);
router.post('/promote', protect, writeRoles, validate(promoteStudentsSchema), promoteStudentsRollover);
router.get('/:id', protect, viewRoles, getStudentById);
router.post('/', protect, writeRoles, validate(createStudentSchema), createStudentAdmission);
router.put('/:id', protect, writeRoles, validate(updateStudentSchema), updateStudent);
router.delete('/:id', protect, authorizeRoles('super_admin', 'admin'), deleteStudentEnrollment);

module.exports = router;
