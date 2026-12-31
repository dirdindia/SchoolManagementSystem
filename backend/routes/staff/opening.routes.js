const express = require('express');
const { getPublicOpenings, getAllOpenings, updateOpening } = require('../../controllers/staff/opening.controller');
const { validate } = require('../../middleware/validate.middleware');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { roleParamSchema, updateOpeningSchema } = require('../../validations/staff/opening.validation');

const router = express.Router();

router.get('/public', getPublicOpenings);
router.get('/', protect, authorizeRoles('super_admin', 'admin', 'hr', 'principal'), getAllOpenings);
router.put(
  '/:role',
  protect,
  authorizeRoles('super_admin', 'admin', 'hr'),
  validate(roleParamSchema, 'params'),
  validate(updateOpeningSchema),
  updateOpening
);

module.exports = router;
