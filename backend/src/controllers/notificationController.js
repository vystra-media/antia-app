import prisma from '../utils/prisma.js';

// Helper function (baaki controllers se call hoga)
export const createNotification = async (userId, title, body, type, data = {}) => {
  try {
    await prisma.notification.create({
      data: { userId, title, body, type, data }
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// @desc    Get user's notifications
// @route   GET /api/v1/notifications
// @access  Private (All roles)
export const getMyNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark notification as read
// @route   PATCH /api/v1/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id, userId: req.user.id },
      data: { isRead: true }
    });
    res.status(200).json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};