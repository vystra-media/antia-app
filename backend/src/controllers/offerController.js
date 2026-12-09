import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js';

export const createOffer = async (req, res) => {
  try {
    const { title, description, discountPercent, startDate, endDate, audience, type, productId } = req.body;
    
    const offer = await prisma.offer.create({
      data: {
        title, 
        description, 
        discountPercent: Number(discountPercent) || 0,
        startDate: new Date(startDate), 
        endDate: new Date(endDate), 
        status: 'LIVE',
        audience: audience || 'ALL',
        type: type || 'OFFER',
        productId: productId || null
      }
    });

    // Notifications to Target Audience
    let targetUsers = [];
    if (audience === 'VENDOR') {
      targetUsers = await prisma.user.findMany({ where: { role: 'VENDOR' } });
    } else if (audience === 'ALL') {
      targetUsers = await prisma.user.findMany({ where: { role: { in: ['CUSTOMER', 'VENDOR'] } } });
    } else {
      targetUsers = await prisma.user.findMany({ where: { role: 'CUSTOMER', city: audience } });
    }

    for (const user of targetUsers) {
      await createNotification(
        user.id,
        type === 'WISH' ? `Greetings: ${title}` : `New Offer: ${title}`,
        description || 'Check out our latest update!',
        'OFFER',
        { offerId: offer.id }
      );
    }
    
    res.status(201).json({ success: true, data: offer });
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};

export const getOffers = async (req, res) => {
  try {
    const offers = await prisma.offer.findMany({ 
      orderBy: { createdAt: 'desc' } 
    });
    res.status(200).json({ success: true, data: offers });
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};

export const getActiveOffers = async (req, res) => {
  try {
    const offers = await prisma.offer.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: offers });
  } catch (error) { 
    console.error("GET OFFERS ERROR:", error);
    res.status(500).json({ message: error.message }); 
  }
};

export const deleteOffer = async (req, res) => {
  try {
    await prisma.offer.delete({ 
      where: { id: req.params.id } 
    });
    res.status(200).json({ success: true, message: 'Offer deleted' });
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};

export const updateOffer = async (req, res) => {
  try {
    const { title, description, discountPercent, startDate, endDate, status } = req.body;
    const offer = await prisma.offer.update({
      where: { id: req.params.id },
      data: { 
        title, 
        description, 
        discountPercent: Number(discountPercent), 
        startDate: new Date(startDate), 
        endDate: new Date(endDate), 
        status 
      }
    });
    res.status(200).json({ success: true, data: offer });
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};