const express = require('express');
const { getNotifications, markAllAsRead, markAsRead } = require('../../controllers/auth/notification.controller');
const { protect } = require('../../middleware/auth.middleware');

const router = express.Router();

router.get('/', protect, getNotifications);
router.patch('/read-all', protect, markAllAsRead);
router.patch('/:id/read', protect, markAsRead);

module.exports = router;
