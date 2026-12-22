import { createNotification } from './notificationController.js';
import prisma from '../utils/prisma.js';
import { CERT_PREFIX, withCertificate } from '../utils/certificate.js';

const generateOrderNo = async () => {
  const year = new Date().getFullYear();
  const count = await prisma.order.count();
  const nextNumber = (count + 1).toString().padStart(4, '0');
  return `ANT-${year}-${nextNumber}`;
};

export const createOrder = async (req, res) => {
  try {
    const { customerId, dealerId, installerId, branchId, totalAmount, items, notes, expectedDeliveryDate } = req.body;
    const orderNo = await generateOrderNo();
    
    let finalBranchId = branchId;
    if (!finalBranchId) {
      const firstBranch = await prisma.branch.findFirst();
      if (!firstBranch) return res.status(400).json({ message: 'No branch found' });
      finalBranchId = firstBranch.id;
    }

    const order = await prisma.order.create({
      data: {
        orderNo, customerId, dealerId, installerId: installerId || null, branchId: finalBranchId, totalAmount, notes,
        expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : null,
        createdById: req.user.id,
        items: { create: items.map(item => ({ productId: item.productId, quantity: item.quantity, rate: item.rate, amount: item.quantity * item.rate })) },
        statusHistory: { create: { toStatus: 'ORDER_PLACED', changedById: req.user.id, note: 'Deal finalised by Admin' } }
      },
      include: { items: true, customer: { select: { name: true, phone: true } }, dealer: { select: { name: true, phone: true } } }
    });
    res.status(201).json({ success: true, data: order });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { customer: { select: { name: true, phone: true } }, dealer: { select: { name: true, phone: true } }, branch: { select: { name: true } }, payments: { select: { amount: true } } },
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
    if (role === 'INSTALLER' && order.installerId === req.user.id && order.status === 'DISPATCHED' && status === 'INSTALLATION') allowed = true;
    if (!allowed) return res.status(403).json({ message: `Role (${role}) cannot change status` });
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status,
        ...(status === 'INSTALLATION' ? { installationCompleted: true, completedAt: new Date() } : {}),
        statusHistory: { create: { fromStatus: order.status, toStatus: status, changedById: req.user.id, note: note && !note.startsWith(CERT_PREFIX) ? note : `Status changed` } }
      }
    });
    if (['PRODUCTION', 'DISPATCHED', 'INSTALLATION'].includes(status)) {
      await createNotification(order.customerId, 'Order Status Updated', `Order ${order.orderNo} is now ${status}`, 'ORDER_STATUS', { orderId: order.id });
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
    else if (role === 'DEALER') filter.dealerId = userId;
    else if (role === 'INSTALLER') filter.installerId = userId;
    else return res.status(403).json({ message: 'Admins should use /orders endpoint' });
    
    const orders = await prisma.order.findMany({
      where: filter,
      include: { 
        items: { include: { product: true } }, 
        customer: { select: { name: true, phone: true, address: true, city: true } }, 
        dealer: { select: { name: true, phone: true } }, 
        installer: { select: { name: true, phone: true } },
        installationPhotos: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        feedback: { include: { media: true } },
        // Payment ki detail sirf customer ko
        ...(role === 'CUSTOMER' ? { payments: true } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: orders.length, data: orders.map(withCertificate) });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const assignInstaller = async (req, res) => {
  try {
    const { installerId, dealerId } = req.body;
    const data = {};
    for (const [field, value, role] of [['installerId', installerId, 'INSTALLER'], ['dealerId', dealerId, 'DEALER']]) {
      if (value === undefined) continue;
      if (value && !(await prisma.user.findFirst({ where: { id: value, role } }))) {
        return res.status(400).json({ message: `Selected ${role.toLowerCase()} not found` });
      }
      data[field] = value || null;
    }
    const order = await prisma.order.update({ where: { id: req.params.id }, data });
    for (const userId of Object.values(data).filter(Boolean)) {
      await createNotification(userId, 'New Job Assigned', `Order ${order.orderNo} has been assigned to you`, 'JOB_ASSIGNED', { orderId: order.id });
    }
    res.status(200).json({ success: true, data: order });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const addPayment = async (req, res) => {
  try {
    const { mode, reference, note } = req.body;
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'Enter a valid amount' });
    if (!['CASH', 'UPI', 'BANK', 'CHEQUE'].includes(mode)) return res.status(400).json({ message: 'Select a payment mode' });

    const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: { payments: true } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const paidBefore = order.payments.reduce((sum, p) => sum + p.amount, 0);
    if (amount > order.totalAmount - paidBefore + 0.01) {
      return res.status(400).json({ message: `Amount is more than the balance (₹${order.totalAmount - paidBefore})` });
    }

    const payment = await prisma.payment.create({ data: { orderId: order.id, amount, mode, reference: reference || null, note: note || null, receivedById: req.user.id } });
    const newPaymentStatus = paidBefore + amount >= order.totalAmount ? 'PAID' : 'PARTIAL';
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: newPaymentStatus } });
    await createNotification(order.customerId, 'Payment Received', `₹${amount} received for order ${order.orderNo}`, 'ORDER_STATUS', { orderId: order.id });
    res.status(201).json({ success: true, data: payment, newPaymentStatus });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const uploadInstallationPhotos = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body;
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'No photos uploaded' });
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order || (req.user.role === 'INSTALLER' && order.installerId !== req.user.id)) {
      return res.status(404).json({ message: 'Order not found' });
    }
    await prisma.installationPhoto.createMany({
      data: req.files.map(file => ({ orderId: id, type: type || 'AFTER', url: file.path }))
    });
    res.status(200).json({ success: true, message: 'Photos uploaded successfully!' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        customer: { select: { name: true, phone: true, city: true } },
        dealer: { select: { name: true, phone: true } },
        installer: { select: { name: true, phone: true } },
        items: { include: { product: true } },
        installationPhotos: true,
        payments: true,
        statusHistory: { orderBy: { createdAt: 'asc' } }
      }
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.status(200).json({ success: true, data: withCertificate(order) });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const issueCertificate = async (req, res) => {
  try {
    const months = Number(req.body.months);
    const terms = String(req.body.terms || '').trim().slice(0, 2000);
    if (!Number.isInteger(months) || months < 1 || months > 240) return res.status(400).json({ message: 'Enter warranty period in months' });
    const order = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!order.installationCompleted) return res.status(400).json({ message: 'Installation is not complete yet' });
    await prisma.orderStatusHistory.create({
      data: { orderId: order.id, fromStatus: order.status, toStatus: order.status, changedById: req.user.id, note: CERT_PREFIX + JSON.stringify({ months, terms }) }
    });
    await createNotification(order.customerId, 'Warranty Certificate Issued', `Certificate for order ${order.orderNo} is ready`, 'ORDER_STATUS', { orderId: order.id });
    res.status(201).json({ success: true });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const deleteOrder = async (req, res) => {
  try {
    await prisma.orderItem.deleteMany({ where: { orderId: req.params.id } });
    await prisma.orderStatusHistory.deleteMany({ where: { orderId: req.params.id } });
    await prisma.payment.deleteMany({ where: { orderId: req.params.id } });
    await prisma.installationPhoto.deleteMany({ where: { orderId: req.params.id } });
    await prisma.feedbackMedia.deleteMany({ where: { feedback: { orderId: req.params.id } } });
    await prisma.feedback.deleteMany({ where: { orderId: req.params.id } });
    await prisma.order.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Order deleted successfully' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};