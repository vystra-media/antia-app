import { createNotification } from './notificationController.js';
import prisma from '../utils/prisma.js';

const generateOrderNo = async () => {
  const year = new Date().getFullYear();
  const count = await prisma.order.count();
  const nextNumber = (count + 1).toString().padStart(4, '0');
  return `ANT-${year}-${nextNumber}`;
};

export const createOrder = async (req, res) => {
  try {
    const { customerId, vendorId, installerId, branchId, totalAmount, items, notes, expectedDeliveryDate } = req.body;
    const orderNo = await generateOrderNo();
    
    // Branch ID fix
    let finalBranchId = branchId;
    if (!finalBranchId) {
      const firstBranch = await prisma.branch.findFirst();
      if (!firstBranch) return res.status(400).json({ message: 'No branch found in database' });
      finalBranchId = firstBranch.id;
    }

    const order = await prisma.order.create({
      data: {
        orderNo, customerId, vendorId, installerId: installerId || null, branchId: finalBranchId, totalAmount, notes,
        expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : null,
        createdById: req.user.id,
        items: { create: items.map(item => ({ productId: item.productId, quantity: item.quantity, rate: item.rate, amount: item.quantity * item.rate })) },
        statusHistory: { create: { toStatus: 'ORDER_PLACED', changedById: req.user.id, note: 'Deal finalised by Admin' } }
      },
      include: { items: true, customer: { select: { name: true, phone: true } }, vendor: { select: { name: true, phone: true } } }
    });
    res.status(201).json({ success: true, data: order });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { customer: { select: { name: true, phone: true } }, vendor: { select: { name: true, phone: true } }, branch: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const role = req.user.role;
    let allowed = false;
    if (role === 'ADMIN') allowed = true; 
    if (role === 'INSTALLER' && order.status === 'DISPATCHED' && status === 'INSTALLATION') allowed = true;
    if (!allowed) return res.status(403).json({ message: `Role (${role}) cannot change status from ${order.status} to ${status}` });
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status,
        ...(status === 'INSTALLATION' ? { installationCompleted: true, completedAt: new Date() } : {}),
        statusHistory: { create: { fromStatus: order.status, toStatus: status, changedById: req.user.id, note: note || `Status changed to ${status}` } }
      }
    });
    if (['PRODUCTION', 'DISPATCHED', 'INSTALLATION'].includes(status)) {
      await createNotification(order.customerId, 'Order Status Updated', `Your order ${order.orderNo} is now ${status}`, 'ORDER_STATUS', { orderId: order.id });
    }
    res.status(200).json({ success: true, data: updatedOrder });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getMyOrders = async (req, res) => {
  try {
    const role = req.user.role;
    const userId = req.user.id;
    let filter = {};
    if (role === 'CUSTOMER') filter.customerId = userId;
    else if (role === 'VENDOR') filter.vendorId = userId;
    else if (role === 'INSTALLER') filter.installerId = userId;
    else return res.status(403).json({ message: 'Admins should use /orders endpoint' });
    
    const orders = await prisma.order.findMany({
      where: filter,
      include: { 
        items: { include: { product: true } }, 
        customer: { select: { name: true, phone: true, address: true, city: true } }, 
        vendor: { select: { name: true, phone: true } }, 
        installer: { select: { name: true, phone: true } } 
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const assignInstaller = async (req, res) => {
  try {
    const { installerId } = req.body;
    const order = await prisma.order.update({ where: { id: req.params.id }, data: { installerId } });
    res.status(200).json({ success: true, data: order });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const addPayment = async (req, res) => {
  try {
    const { amount, mode, reference, note } = req.body;
    const payment = await prisma.payment.create({ data: { orderId: req.params.id, amount: Number(amount), mode, reference, note, receivedById: req.user.id } });
    const allPayments = await prisma.payment.aggregate({ where: { orderId: req.params.id }, _sum: { amount: true } });
    const totalPaid = allPayments._sum.amount || 0;
    const order = await prisma.order.findUnique({ where: { id: req.params.id } });
    let newPaymentStatus = 'PARTIAL';
    if (totalPaid >= order.totalAmount) newPaymentStatus = 'PAID';
    await prisma.order.update({ where: { id: req.params.id }, data: { paymentStatus: newPaymentStatus } });
    res.status(201).json({ success: true, data: payment, newPaymentStatus });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const uploadInstallationPhotos = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body;
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'No photos uploaded' });
    
    const photoUrls = req.files.map(file => `https://antia-backend-avga.onrender.com/uploads/installation/${file.filename}`);
    
    for (let url of photoUrls) {
      await prisma.installationPhoto.create({ data: { orderId: id, type: type || 'AFTER', url: url } });
    }
    await prisma.order.update({ where: { id }, data: { installationCompleted: true, completedAt: new Date(), status: 'INSTALLATION' } });
    res.status(200).json({ success: true, message: 'Photos uploaded successfully!' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        customer: { select: { name: true, phone: true, city: true } },
        vendor: { select: { name: true, phone: true } },
        installer: { select: { name: true, phone: true } },
        items: { include: { product: true } },
        installationPhotos: true,
        payments: true
      }
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.installationPhotos) {
      order.installationPhotos = order.installationPhotos.map(photo => {
        let path = photo.url.replace('http://localhost:5000', '').replace('https://antia-backend-avga.onrender.com', '');
        photo.url = `https://antia-backend-avga.onrender.com${path}`;
        return photo;
      });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const deleteOrder = async (req, res) => {
  try {
    await prisma.orderItem.deleteMany({ where: { orderId: req.params.id } });
    await prisma.orderStatusHistory.deleteMany({ where: { orderId: req.params.id } });
    await prisma.payment.deleteMany({ where: { orderId: req.params.id } });
    await prisma.installationPhoto.deleteMany({ where: { orderId: req.params.id } });
    await prisma.feedback.deleteMany({ where: { orderId: req.params.id } });
    await prisma.order.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Order deleted successfully' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};