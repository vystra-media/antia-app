import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js';

export const createEnquiry = async (req, res) => {
  try {
    const { productId, message, width, height, quantity } = req.body;
    
    const enquiry = await prisma.enquiry.create({
      data: {
        customerId: req.user.id, productId, width: width ? Number(width) : null,
        height: height ? Number(height) : null, quantity: quantity ? Number(quantity) : null,
        // Pehla message bhi save karo
        messages: { create: { senderId: req.user.id, message: message } }
      }
    });

    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    if (admin) {
      await createNotification(admin.id, 'New Enquiry', `New enquiry received.`, 'ENQUIRY', { enquiryId: enquiry.id });
    }
    res.status(201).json({ success: true, data: enquiry });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await prisma.enquiry.findMany({
      include: { 
        product: { select: { name: true } },
        messages: { orderBy: { createdAt: 'asc' } } 
      },
      orderBy: { createdAt: 'desc' }
    });
    const customers = await prisma.user.findMany({ where: { role: 'CUSTOMER' } });
    const finalData = enquiries.map(eq => {
      return { ...eq, customer: customers.find(c => c.id === eq.customerId) };
    });
    res.status(200).json({ success: true, count: finalData.length, data: finalData });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getMyEnquiries = async (req, res) => {
  try {
    const enquiries = await prisma.enquiry.findMany({
      where: { customerId: req.user.id },
      include: { 
        product: { select: { name: true } },
        messages: { orderBy: { createdAt: 'asc' } } 
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: enquiries.length, data: enquiries });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const deleteEnquiry = async (req, res) => {
  try {
    await prisma.enquiryMessage.deleteMany({ where: { enquiryId: req.params.id } });
    await prisma.enquiry.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Enquiry deleted' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const replyToEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { replyMessage } = req.body;
    const enquiry = await prisma.enquiry.findUnique({ where: { id } });
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });

    await prisma.enquiryMessage.create({
      data: { enquiryId: id, senderId: req.user.id, message: replyMessage }
    });
    await createNotification(enquiry.customerId, 'Admin Replied to your Enquiry', replyMessage, 'ENQUIRY_REPLY', { enquiryId: id });
    res.status(200).json({ success: true, message: 'Reply sent' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const replyToEnquiryByCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { replyMessage } = req.body;
    const enquiry = await prisma.enquiry.findUnique({ where: { id } });
    if (!enquiry || enquiry.customerId !== req.user.id) return res.status(404).json({ message: 'Enquiry not found' });

    await prisma.enquiryMessage.create({
      data: { enquiryId: id, senderId: req.user.id, message: replyMessage }
    });
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    if (admin) await createNotification(admin.id, 'Customer Replied', replyMessage, 'ENQUIRY_REPLY', { enquiryId: id });
    res.status(200).json({ success: true, message: 'Reply sent' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};