const express = require('express');
const {
  listCertificateRequestsAdmin,
  reviewCertificateRequest
} = require('../../controllers/students/certificate.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { reviewCertificateSchema } = require('../../validations/students/certificate.validation');

const router = express.Router();
const approvalRoles = authorizeRoles('super_admin', 'admin', 'principal', 'coordinator', 'accountant', 'reception');

router.use(protect, approvalRoles);
router.get('/', listCertificateRequestsAdmin);
router.patch('/:id/review', validate(reviewCertificateSchema), reviewCertificateRequest);

module.exports = router;
