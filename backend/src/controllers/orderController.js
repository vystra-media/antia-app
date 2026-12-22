import bcrypt from 'bcryptjs';
import { createNotification } from './notificationController.js';
import prisma from '../utils/prisma.js';
import { franchiseOwners } from '../utils/branches.js';
import { CERT_PREFIX, withCertificate } from '../utils/certificate.js';

const generateOrderNo = async () => {
  const prefix = `ANT-${new Date().getFullYear()}-`;
  // Count ki jagah sabse bada number: order delete hone ke baad number dobara na bane
  const last = await prisma.order.findFirst({ where: { orderNo: { startsWith: prefix } }, orderBy: { orderNo: 'desc' }, select: { orderNo: true } });
  const nextNumber = (Number(last?.orderNo.slice(prefix.length)) || 0) + 1;
  return prefix + String(nextNumber).padStart(4, '0');
};

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

export const createOrder = async (req, res) => {
  try {
    const { customerId, newCustomer, leadId, installerId, branchId, items, notes, expectedDeliveryDate } = req.body;
    let { dealerId } = req.body;

    if (!Array.isArray(items) || items.length === 0) throw badRequest('Add at least one product');
    const rows = items.map(item => ({ productId: item.productId, quantity: Number(item.quantity), rate: Number(item.rate) }));
    if (rows.some(r => !r.productId || !Number.isInteger(r.quantity) || r.quantity < 1 || !Number.isFinite(r.rate) || r.rate < 0)) {
      throw badRequest('Check product, quantity and rate in every row');
    }

    let lead = null;
    if (leadId) {
      lead = await prisma.lead.findUnique({ where: { id: leadId } });
      if (!lead || lead.status !== 'WON') throw badRequest('Order can be created only for a Won deal');
      if (lead.orderId) throw badRequest('Order is already created for this deal');
      dealerId = lead.dealerId;
    }

    const wanted = lead?.branchId || branchId;
    const branch = wanted
      ? await prisma.branch.findUnique({ where: { id: wanted } })
      : await prisma.branch.findFirst({ where: { marginPercent: null }, orderBy: { createdAt: 'asc' } });
    if (!branch) throw badRequest('No branch found');
    const finalBranchId = branch.id;

    // Naya customer: usi phone ka customer pehle se ho to wahi use hoga
    let finalCustomerId = customerId;
    let createCustomer = null;
    if (!finalCustomerId) {
      const name = String(newCustomer?.name || '').trim();
      const phone = String(newCustomer?.phone || '').trim();
      if (!name || !phone) throw badRequest('Select a customer');
      const existing = await prisma.user.findUnique({ where: { phone } });
      if (existing && existing.role !== 'CUSTOMER') throw badRequest(`This phone number belongs to a ${existing.role} account`);
      if (existing) finalCustomerId = existing.id;
      else {
        const password = String(newCustomer.password || '');
        if (password.length < 6) throw badRequest('Customer password must be at least 6 characters');
        createCustomer = { name, phone, role: 'CUSTOMER', city: lead?.city || null, passwordHash: await bcrypt.hash(password, 10) };
      }
    }

    const orderNo = await generateOrderNo();
    const order = await prisma.$transaction(async (tx) => {
      if (createCustomer) finalCustomerId = (await tx.user.create({ data: createCustomer })).id;
      const created = await tx.order.create({
        data: {
          orderNo, customerId: finalCustomerId, dealerId: dealerId || null, installerId: installerId || null, branchId: finalBranchId, franchisePercent: branch.marginPercent,
          totalAmount: rows.reduce((sum, r) => sum + r.quantity * r.rate, 0), notes,
          expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : null,
          createdById: req.user.id,
          items: { create: rows.map(r => ({ ...r, amount: r.quantity * r.rate })) },
          statusHistory: { create: { toStatus: 'ORDER_PLACED', changedById: req.user.id, note: 'Deal finalised by Admin' } }
        },
        include: { items: true, customer: { select: { name: true, phone: true } }, dealer: { select: { name: true, phone: true } } }
      });
      if (lead) {
        // orderId: null ki shart se double click par do order nahi banenge
        const linked = await tx.lead.updateMany({ where: { id: lead.id, orderId: null }, data: { orderId: created.id, branchId: finalBranchId } });
        if (!linked.count) throw badRequest('Order is already created for this deal');
      }
      return created;
    });

    if (lead) {
      for (const userId of [lead.salesId, lead.dealerId].filter(Boolean)) {
        await createNotification(userId, 'Order Created', `Order ${order.orderNo} created for ${lead.customerName}`, 'LEAD', { leadId: lead.id });
      }
    }
    for (const owner of await franchiseOwners(finalBranchId)) {
      await createNotification(owner.id, 'New Franchise Order', `Order ${order.orderNo} has been created`, 'FRANCHISE', { orderId: order.id });
    }
    res.status(201).json({ success: true, data: order });
  } catch (error) { res.status(error.status || 500).json({ message: error.message }); }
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
      for (const owner of await franchiseOwners(order.branchId)) {
        await createNotification(owner.id, 'Order Status Updated', `Order ${order.orderNo} is now ${status}`, 'FRANCHISE', { orderId: order.id });
      }
      const lead = await prisma.lead.findFirst({ where: { orderId: order.id } });
      if (lead?.salesId) await createNotification(lead.salesId, 'Order Status Updated', `${lead.customerName}: order ${order.orderNo} is now ${status}`, 'LEAD', { leadId: lead.id });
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
    await prisma.lead.updateMany({ where: { orderId: req.params.id }, data: { orderId: null } });
    res.status(200).json({ success: true, message: 'Order deleted successfully' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};