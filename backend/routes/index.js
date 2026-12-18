const express = require('express');
const authRoutes = require('./auth.routes');
const openingRoutes = require('./opening.routes');
const applicationRoutes = require('./application.routes');
const staffRoutes = require('./staff.routes');
const notificationRoutes = require('./notification.routes');
const schoolProfileRoutes = require('./schoolProfile.routes');
const classesRoutes = require('./classes.routes');
const circularRoutes = require('./circular.routes');
const gradingRoutes = require('./grading.routes');
const alumniRoutes = require('./alumni.routes');
const rolePermissionRoutes = require('./rolePermission.routes');
const workflowRoutes = require('./workflow.routes');
const complianceRoutes = require('./compliance.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/openings', openingRoutes);
router.use('/applications', applicationRoutes);
router.use('/staff', staffRoutes);
router.use('/notifications', notificationRoutes);
router.use('/school-profile', schoolProfileRoutes);
router.use('/classes', classesRoutes);
router.use('/circulars', circularRoutes);
router.use('/grading', gradingRoutes);
router.use('/alumni', alumniRoutes);
router.use('/roles', rolePermissionRoutes);
router.use('/workflows', workflowRoutes);
router.use('/compliance', complianceRoutes);

module.exports = router;
