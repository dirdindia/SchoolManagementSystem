const express = require('express');
const {
  listStudents,
  createStudentAdmission,
  getStudentById,
  updateStudent,
  deleteStudentEnrollment
} = require('../controllers/student.controller');
const { protect, authorizeRoles } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  createStudentSchema,
  updateStudentSchema
} = require('../validations/student.validation');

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
router.get('/:id', protect, viewRoles, getStudentById);
router.post('/', protect, writeRoles, validate(createStudentSchema), createStudentAdmission);
router.put('/:id', protect, writeRoles, validate(updateStudentSchema), updateStudent);
router.delete('/:id', protect, authorizeRoles('super_admin', 'admin'), deleteStudentEnrollment);

module.exports = router;
