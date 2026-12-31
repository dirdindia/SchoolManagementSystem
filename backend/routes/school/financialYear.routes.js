const express = require('express');
const {
  listFinancialYears,
  createFinancialYear,
  updateFinancialYear,
  activateFinancialYear,
  toggleLockFinancialYear,
  deleteFinancialYear,
  listHolidays,
  createHoliday,
  deleteHoliday,
  cloneFinancialYearSetup
} = require('../../controllers/school/financialYear.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  financialYearBodySchema,
  holidayBodySchema,
  cloneFySetupSchema
} = require('../../validations/school/financialYear.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal', 'coordinator');

router.get('/', protect, listFinancialYears);
router.post('/clone-setup', protect, adminRoles, validate(cloneFySetupSchema), cloneFinancialYearSetup);
router.post('/', protect, adminRoles, validate(financialYearBodySchema), createFinancialYear);
router.put('/:id', protect, adminRoles, validate(financialYearBodySchema), updateFinancialYear);
router.patch('/:id/activate', protect, adminRoles, activateFinancialYear);
router.patch('/:id/lock', protect, adminRoles, toggleLockFinancialYear);
router.delete('/:id', protect, adminRoles, deleteFinancialYear);

router.get('/:id/holidays', protect, listHolidays);
router.post('/:id/holidays', protect, adminRoles, validate(holidayBodySchema), createHoliday);
router.delete('/:id/holidays/:holidayId', protect, adminRoles, deleteHoliday);

module.exports = router;
