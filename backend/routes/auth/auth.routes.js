const express = require('express');
const { login, getMe, createUser } = require('../../controllers/auth/auth.controller');
const { validate } = require('../../middleware/validate.middleware');
const { protect, authorizeRoles } = require('../../middleware/auth.middleware');
const { loginSchema, createUserSchema } = require('../../validations/auth/auth.validation');

const router = express.Router();

router.post('/login', validate(loginSchema), login);
router.get('/me', protect, getMe);
router.post('/users', protect, authorizeRoles('super_admin', 'admin'), validate(createUserSchema), createUser);

module.exports = router;
