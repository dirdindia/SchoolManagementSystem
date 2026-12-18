const express = require('express');
const {
  getAcademicOverview,
  createSchoolClass,
  updateSchoolClass,
  deleteSchoolClass,
  createSubject,
  updateSubject,
  deleteSubject,
  updateAcademicMeta
} = require('../controllers/classes.controller');
const { protect, authorizeRoles } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  createClassSchema,
  updateClassSchema,
  subjectSchema,
  updateMetaSchema
} = require('../validations/classes.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal');

// Public read endpoint for Admin Panel & Landing Page dropdowns
router.get('/', getAcademicOverview);

// Houses, Categories & Campus Schedule
router.put('/meta', protect, adminRoles, validate(updateMetaSchema), updateAcademicMeta);

// Subjects CRUD
router.post('/subjects', protect, adminRoles, validate(subjectSchema), createSubject);
router.put('/subjects/:id', protect, adminRoles, validate(subjectSchema), updateSubject);
router.delete('/subjects/:id', protect, adminRoles, deleteSubject);

// Classes & Sections CRUD
router.post('/', protect, adminRoles, validate(createClassSchema), createSchoolClass);
router.put('/:id', protect, adminRoles, validate(updateClassSchema), updateSchoolClass);
router.delete('/:id', protect, adminRoles, deleteSchoolClass);

module.exports = router;
