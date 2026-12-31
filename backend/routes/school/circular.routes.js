const express = require('express');
const {
  listPublicCirculars,
  listAllCirculars,
  createCircular,
  updateCircular,
  deleteCircular
} = require('../../controllers/school/circular.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { circularBodySchema } = require('../../validations/school/circular.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal', 'coordinator');

router.get('/public', listPublicCirculars);

router.get('/', protect, listAllCirculars);
router.post('/', protect, adminRoles, validate(circularBodySchema), createCircular);
router.put('/:id', protect, adminRoles, validate(circularBodySchema), updateCircular);
router.delete('/:id', protect, adminRoles, deleteCircular);

module.exports = router;
