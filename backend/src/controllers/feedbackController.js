import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js';

export const createFeedback = async (req, res) => {
  try {
    const { id } = req.params; 
    const { overallRating, installerRating, reviewText, showPublicly } = req.body;

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.customerId !== req.user.id) return res.status(403).json({ message: 'Not your order' });
    if (!order.installationCompleted) return res.status(400).json({ message: 'Feedback allowed only after installation' });

    const existingFeedback = await prisma.feedback.findUnique({ where: { orderId: id } });
    if (existingFeedback) return res.status(400).json({ message: 'Feedback already submitted' });

    const editableUntil = new Date();
    editableUntil.setDate(editableUntil.getDate() + 7);

    const feedback = await prisma.feedback.create({
      data: {
        orderId: id,
        customerId: req.user.id,
        overallRating: Number(overallRating),
        installerRating: installerRating ? Number(installerRating) : null,
        reviewText,
        showPublicly: showPublicly !== undefined ? String(showPublicly) === 'true' : true,
        editableUntil
      }
    });

    // Media Save Karo (Sirf aage ka path save kar rahe hain)
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const isVideo = file.mimetype.startsWith('video');
        await prisma.feedbackMedia.create({
          data: {
            feedbackId: feedback.id,
            type: isVideo ? 'VIDEO' : 'IMAGE',
            url: file.path,
            sizeBytes: file.size || 0
          }
        });
      }
    }

    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
    for (const admin of admins) {
      await createNotification(admin.id, 'New Customer Feedback', `${order.orderNo}: ${feedback.overallRating}/5`, 'FEEDBACK', { orderId: id });
    }

    res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllFeedback = async (req, res) => {
  try {
    const feedbacks = await prisma.feedback.findMany({
      include: {
        order: { select: { id: true, orderNo: true } },
        customer: { select: { name: true } },
        media: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: feedbacks.length, data: feedbacks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};