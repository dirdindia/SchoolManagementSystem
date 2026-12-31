const express = require('express');
const {
  listAlumni,
  createAlumni,
  updateAlumni,
  deleteAlumni
} = require('../../controllers/students/alumni.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { alumniBodySchema } = require('../../validations/students/alumni.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal', 'coordinator', 'reception');

router.get('/', protect, listAlumni);
router.post('/', protect, adminRoles, validate(alumniBodySchema), createAlumni);
router.put('/:id', protect, adminRoles, validate(alumniBodySchema), updateAlumni);
router.delete('/:id', protect, adminRoles, deleteAlumni);

module.exports = router;
