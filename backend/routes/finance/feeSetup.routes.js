const express = require('express');
const {
  getFeeSetup,
  saveFeeSetupConfig,
  saveClassFeeSlabs,
  deleteClassFeeSlab,
  copyFeeSetupFromYear
} = require('../../controllers/finance/feeSetup.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  feeConfigBodySchema,
  feeSlabsBodySchema,
  copyFeeSetupSchema
} = require('../../validations/finance/feeSetup.validation');

const router = express.Router();
const feeRoles = authorizeRoles('super_admin', 'admin', 'principal', 'accountant');

router.get('/setup', protect, getFeeSetup);
router.put('/setup/config', protect, feeRoles, validate(feeConfigBodySchema), saveFeeSetupConfig);
router.put('/setup/slabs', protect, feeRoles, validate(feeSlabsBodySchema), saveClassFeeSlabs);
router.post('/setup/copy-from', protect, feeRoles, validate(copyFeeSetupSchema), copyFeeSetupFromYear);
router.delete('/setup/slabs/:slabId', protect, feeRoles, deleteClassFeeSlab);

module.exports = router;
