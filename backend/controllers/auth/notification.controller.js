const { Notification } = require('../../models/auth/Notification');
const { asyncHandler } = require('../../utils/asyncHandler');
const { syncComplianceExpiryAlerts } = require('../../utils/syncComplianceAlerts');

// GET /api/notifications
const getNotifications = asyncHandler(async (req, res) => {
  await syncComplianceExpiryAlerts();

  const filter = {
    targetRoles: req.user.role,
    targetStudentId: null,
    $or: [{ targetUserId: null }, { targetUserId: req.user._id }]
  };

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(20).lean(),
    Notification.countDocuments({ ...filter, isRead: false })
  ]);

  res.status(200).json({
    success: true,
    unreadCount,
    data: notifications
  });
});

// PATCH /api/notifications/read-all
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    {
      targetRoles: req.user.role,
      targetStudentId: null,
      $or: [{ targetUserId: null }, { targetUserId: req.user._id }],
      isRead: false
    },
    { $set: { isRead: true, readAt: new Date() } }
  );

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.'
  });
});

// PATCH /api/notifications/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  const updated = await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      targetRoles: req.user.role,
      $or: [{ targetUserId: null }, { targetUserId: req.user._id }]
    },
    { $set: { isRead: true, readAt: new Date() } },
    { new: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Notification not found.' });
  }

  res.status(200).json({
    success: true,
    data: updated
  });
});

module.exports = {
  getNotifications,
  markAllAsRead,
  markAsRead
};
