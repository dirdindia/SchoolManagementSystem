const express = require('express');
const {
  listRolePermissions,
  upsertRolePermission,
  updateRolePermission,
  deleteRolePermission,
  loadStandardRolesPreset
} = require('../../controllers/auth/rolePermission.controller');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const { rolePermissionBodySchema } = require('../../validations/auth/rolePermission.validation');

const router = express.Router();
const adminRoles = authorizeRoles('super_admin', 'admin', 'principal');

router.get('/', protect, adminRoles, listRolePermissions);
router.post('/load-defaults', protect, adminRoles, loadStandardRolesPreset);
router.post('/', protect, adminRoles, validate(rolePermissionBodySchema), upsertRolePermission);
router.put('/:id', protect, adminRoles, validate(rolePermissionBodySchema), updateRolePermission);
router.delete('/:id', protect, adminRoles, deleteRolePermission);

module.exports = router;
