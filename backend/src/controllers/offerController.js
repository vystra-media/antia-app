import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js';

// Sirf festival wishes. (Database table ka naam 'Offer' hi hai; template ka naam bannerUrl mein rehta hai.)
const AUDIENCES = ['ALL', 'CUSTOMER', 'DEALER', 'INSTALLER', 'SALES', 'FRANCHISE'];

export const createOffer = async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const message = String(req.body.message || '').trim();
    const audience = req.body.audience || 'ALL';
    if (!title || !message) return res.status(400).json({ message: 'Title and message are required' });
    if (!AUDIENCES.includes(audience)) return res.status(400).json({ message: 'Invalid audience' });

    const now = new Date();
    const wish = await prisma.offer.create({
      data: {
        title, description: message, audience, type: 'WISH', status: 'LIVE',
        bannerUrl: req.body.templateKey || null,
        startDate: now, endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        createdById: req.user.id
      }
    });

    const users = await prisma.user.findMany({
      where: { isActive: true, role: audience === 'ALL' ? { in: ['CUSTOMER', 'DEALER', 'INSTALLER', 'SALES', 'FRANCHISE'] } : audience },
      select: { id: true }
    });
    for (const user of users) {
      await createNotification(user.id, title, message, 'OFFER', { offerId: wish.id });
    }
    res.status(201).json({ success: true, data: wish, sentTo: users.length });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getOffers = async (req, res) => {
  try {
    const wishes = await prisma.offer.findMany({ where: { type: 'WISH' }, orderBy: { createdAt: 'desc' } });
    res.status(200).json({ success: true, data: wishes });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// Har user ko sirf apne liye bheji gayi, pichle 30 din ki wishes
export const getActiveOffers = async (req, res) => {
  try {
    const wishes = await prisma.offer.findMany({
      where: { type: 'WISH', audience: { in: ['ALL', req.user.role] }, endDate: { gte: new Date() } },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: wishes });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const deleteOffer = async (req, res) => {
  try {
    await prisma.offer.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Wish deleted' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
