const express = require('express');
const {
  listComplianceDocs,
  createComplianceDoc,
  updateComplianceDoc,
  deleteComplianceDoc,
  loadStandardChecklist
} = require('../../controllers/school/compliance.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { complianceBodySchema } = require('../../validations/school/compliance.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal', 'coordinator');

router.get('/', protect, adminRoles, listComplianceDocs);
router.post('/load-defaults', protect, adminRoles, loadStandardChecklist);
router.post('/', protect, adminRoles, validate(complianceBodySchema), createComplianceDoc);
router.put('/:id', protect, adminRoles, validate(complianceBodySchema), updateComplianceDoc);
router.delete('/:id', protect, adminRoles, deleteComplianceDoc);

module.exports = router;
