const express = require('express');
const {
  getFeeLedger,
  listFeeReceipts,
  collectStudentFee,
  voidFeeReceipt,
  getPayrollRegister,
  releaseStaffSalary
} = require('../../controllers/finance/feesPayroll.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { collectFeeSchema, paySalarySchema } = require('../../validations/finance/feesPayroll.validation');

const router = express.Router();
const financeRoles = authorizeRoles('super_admin', 'admin', 'principal', 'accountant');
const payrollRoles = authorizeRoles('super_admin', 'admin', 'principal', 'accountant', 'hr');

router.get('/ledger', protect, financeRoles, getFeeLedger);
router.get('/receipts', protect, financeRoles, listFeeReceipts);
router.post('/collect', protect, financeRoles, validate(collectFeeSchema), collectStudentFee);
router.delete('/receipts/:id', protect, authorizeRoles('super_admin', 'admin', 'accountant'), voidFeeReceipt);

router.get('/payroll', protect, payrollRoles, getPayrollRegister);
router.post('/payroll/pay', protect, payrollRoles, validate(paySalarySchema), releaseStaffSalary);

module.exports = router;
