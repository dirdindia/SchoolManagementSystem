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
} = require('../../controllers/academics/classes.controller');
const {
  getClassAllocations,
  saveClassAllocation,
  copyClassAllocations
} = require('../../controllers/academics/classAllocation.controller');
const {
  getTimetableWorkspace,
  savePeriodSchedule,
  loadDefaultBellSchedule,
  saveSectionTimetable
} = require('../../controllers/academics/timetable.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  createClassSchema,
  updateClassSchema,
  subjectSchema,
  updateMetaSchema,
  allocationBodySchema,
  copyAllocationsSchema
} = require('../../validations/academics/classes.validation');
const {
  periodScheduleBodySchema,
  sectionTimetableBodySchema
} = require('../../validations/academics/timetable.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal', 'coordinator');

// Public read endpoint for Admin Panel & Landing Page dropdowns
router.get('/', getAcademicOverview);

// FY-Scoped Class Teacher & Subject-Teacher Allocations
router.get('/allocations', protect, getClassAllocations);
router.put('/allocations', protect, adminRoles, validate(allocationBodySchema), saveClassAllocation);
router.post('/allocations/copy-from', protect, adminRoles, validate(copyAllocationsSchema), copyClassAllocations);

// FY-Scoped Weekly Timetable & Bell Schedule
router.get('/timetable', protect, getTimetableWorkspace);
router.put('/timetable/schedule', protect, adminRoles, validate(periodScheduleBodySchema), savePeriodSchedule);
router.post('/timetable/schedule/load-defaults', protect, adminRoles, loadDefaultBellSchedule);
router.put('/timetable/section', protect, adminRoles, validate(sectionTimetableBodySchema), saveSectionTimetable);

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
