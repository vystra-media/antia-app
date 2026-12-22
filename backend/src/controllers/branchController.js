import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js';
import { branchOfUser } from '../utils/branches.js';

const round = (n) => Math.round(n * 100) / 100;
const percent = (value) => {
  const n = Number(value);
  if (value === '' || value === null || !Number.isFinite(n) || n < 0 || n > 100) throw Object.assign(new Error('Margin must be between 0 and 100'), { status: 400 });
  return n;
};
const fail = (res, error) => res.status(error.status || (error.code === 'P2002' ? 400 : 500)).json({ message: error.code === 'P2002' ? 'This name or phone number is already used' : error.message });

// Franchise ka hissa = order ka %, usme se dealer aur sales commission
const orderRow = (order, lead) => {
  const share = order.franchisePercent == null ? 0 : round(order.totalAmount * order.franchisePercent / 100);
  const commissions = order.franchisePercent == null ? 0 : (lead?.dealerCommission || 0) + (lead?.salesCommission || 0);
  return {
    id: order.id, orderNo: order.orderNo, status: order.status, createdAt: order.createdAt, installationCompleted: order.installationCompleted,
    expectedDeliveryDate: order.expectedDeliveryDate, statusHistory: order.statusHistory,
    customer: order.customer, total: order.totalAmount, received: order.payments.reduce((s, p) => s + p.amount, 0),
    percent: order.franchisePercent, share, commissions, net: round(share - commissions), paid: order.franchisePaidAmount
  };
};

const loadOrders = async (where) => {
  const orders = await prisma.order.findMany({
    where, orderBy: { createdAt: 'desc' },
    include: {
      customer: { select: { name: true, phone: true } },
      payments: { select: { amount: true } },
      statusHistory: { select: { toStatus: true, createdAt: true }, orderBy: { createdAt: 'asc' } }
    }
  });
  const leads = await prisma.lead.findMany({ where: { orderId: { in: orders.map(o => o.id) } } });
  const byOrder = Object.fromEntries(leads.map(l => [l.orderId, l]));
  return orders.map(o => ({ ...orderRow(o, byOrder[o.id]), branchId: o.branchId }));
};

export const listBranches = async (req, res) => {
  try {
    const data = await prisma.branch.findMany({ select: { id: true, name: true, marginPercent: true }, orderBy: { createdAt: 'asc' } });
    res.status(200).json({ success: true, data });
  } catch (error) { fail(res, error); }
};

// Admin: sab branches. Franchise: sirf apni.
export const report = async (req, res) => {
  try {
    let branches;
    if (req.user.role === 'FRANCHISE') {
      const own = await branchOfUser(req.user.id);
      branches = own && own.marginPercent != null ? [own] : [];
    } else {
      branches = await prisma.branch.findMany({ orderBy: { createdAt: 'asc' } });
    }
    const ids = branches.map(b => b.id);
    const [orders, leads, people] = await Promise.all([
      loadOrders({ branchId: { in: ids } }),
      prisma.lead.findMany({ where: { branchId: { in: ids } }, select: { branchId: true, status: true } }),
      prisma.user.findMany({ where: { branchId: { in: ids }, role: { in: ['FRANCHISE', 'SALES', 'DEALER'] } }, select: { branchId: true, role: true, name: true, phone: true } })
    ]);
    const data = branches.map(b => {
      const mine = orders.filter(o => o.branchId === b.id);
      const live = mine.filter(o => o.status !== 'CANCELLED');
      const sum = (key) => round(live.reduce((s, o) => s + o[key], 0));
      const myLeads = leads.filter(l => l.branchId === b.id);
      return {
        id: b.id, name: b.name, marginPercent: b.marginPercent,
        owner: people.find(p => p.branchId === b.id && p.role === 'FRANCHISE') || null,
        sales: people.filter(p => p.branchId === b.id && p.role === 'SALES').length,
        dealers: people.filter(p => p.branchId === b.id && p.role === 'DEALER').length,
        openLeads: myLeads.filter(l => !['WON', 'LOST'].includes(l.status)).length,
        wonLeads: myLeads.filter(l => l.status === 'WON').length,
        orderCount: live.length, total: sum('total'), received: sum('received'), share: sum('share'),
        commissions: sum('commissions'), net: sum('net'), paid: sum('paid'), due: round(sum('net') - sum('paid')),
        orders: mine
      };
    });
    res.status(200).json({ success: true, data });
  } catch (error) { fail(res, error); }
};

// Naam + margin = franchise (owner ka login zaroori). Sirf naam = apni branch.
export const createBranch = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const isFranchise = Boolean(req.body.owner);
    const data = { name, marginPercent: isFranchise ? percent(req.body.marginPercent) : null };
    let owner = null;
    if (isFranchise) {
      const ownerName = String(req.body.owner.name || '').trim();
      const phone = String(req.body.owner.phone || '').trim();
      const password = String(req.body.owner.password || '');
      if (!ownerName || !phone) return res.status(400).json({ message: 'Owner name and phone are required' });
      if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
      if (await prisma.user.findUnique({ where: { phone } })) return res.status(400).json({ message: 'User with this phone already exists' });
      owner = { name: ownerName, phone, role: 'FRANCHISE', city: name, passwordHash: await bcrypt.hash(password, 10) };
    }
    await prisma.$transaction(async (tx) => {
      const branch = await tx.branch.create({ data });
      if (owner) await tx.user.create({ data: { ...owner, branchId: branch.id } });
    });
    res.status(201).json({ success: true });
  } catch (error) { fail(res, error); }
};

// Margin badalne se purane order nahi badalte
export const updateBranch = async (req, res) => {
  try {
    const branch = await prisma.branch.findUnique({ where: { id: req.params.id } });
    if (!branch) return res.status(404).json({ message: 'Branch not found' });
    const data = {};
    if (req.body.name !== undefined) {
      data.name = String(req.body.name).trim();
      if (!data.name) return res.status(400).json({ message: 'Name is required' });
    }
    if (req.body.marginPercent !== undefined && branch.marginPercent != null) data.marginPercent = percent(req.body.marginPercent);
    await prisma.branch.update({ where: { id: branch.id }, data });
    res.status(200).json({ success: true });
  } catch (error) { fail(res, error); }
};

export const payout = async (req, res) => {
  try {
    const [row] = await loadOrders({ id: req.params.orderId });
    if (!row || row.percent == null) return res.status(404).json({ message: 'Franchise order not found' });
    const amount = req.body.paid ? Math.max(row.net, 0) : 0;
    await prisma.order.update({ where: { id: row.id }, data: { franchisePaidAmount: amount } });
    if (amount) {
      const owners = await prisma.user.findMany({ where: { role: 'FRANCHISE', branchId: row.branchId }, select: { id: true } });
      for (const o of owners) await createNotification(o.id, 'Payment from Antia', `Rs ${amount} paid for order ${row.orderNo}`, 'FRANCHISE', { orderId: row.id });
    }
    res.status(200).json({ success: true });
  } catch (error) { fail(res, error); }
};
