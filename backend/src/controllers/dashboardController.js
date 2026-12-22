import prisma from '../utils/prisma.js';

const STAGES = ['ORDER_PLACED', 'PRODUCTION', 'DISPATCHED', 'INSTALLATION', 'CANCELLED'];
const monthKey = (date) => date.toLocaleString('en-IN', { month: 'short', timeZone: 'Asia/Kolkata' });

export const getAdminSummary = async (req, res) => {
  try {
    const [orders, payments, userGroups, pendingKyc, openComplaints, newEnquiries, newLeads] = await Promise.all([
      prisma.order.findMany({
        select: {
          id: true, orderNo: true, status: true, totalAmount: true, installerId: true,
          customer: { select: { name: true, phone: true } },
          payments: { select: { amount: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.payment.findMany({ select: { amount: true, receivedOn: true } }),
      prisma.user.groupBy({ by: ['role'], _count: { role: true } }),
      prisma.dealerProfile.count({ where: { kycStatus: 'PENDING' } }),
      prisma.complaint.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
      prisma.enquiry.count({ where: { status: 'NEW' } }),
      prisma.lead.count({ where: { status: 'NEW' } }),
    ]);

    const users = { ADMIN: 0, CUSTOMER: 0, DEALER: 0, INSTALLER: 0, SALES: 0, FRANCHISE: 0 };
    userGroups.forEach(g => { users[g.role] = g._count.role; });

    const stages = STAGES.map(status => ({ status, count: 0, pending: 0 }));
    const dues = [];
    let pendingAmount = 0;
    let unassigned = 0;
    for (const order of orders) {
      const stage = stages.find(s => s.status === order.status);
      stage.count += 1;
      if (order.status === 'CANCELLED') continue;
      const balance = Math.max(order.totalAmount - order.payments.reduce((sum, p) => sum + p.amount, 0), 0);
      stage.pending += balance;
      pendingAmount += balance;
      if (balance > 0) dues.push({ id: order.id, orderNo: order.orderNo, name: order.customer?.name, phone: order.customer?.phone, balance });
      if (!order.installerId && order.status !== 'INSTALLATION') unassigned += 1;
    }
    dues.sort((a, b) => b.balance - a.balance);

    // Pichle 6 mahine, sahi order mein
    const now = new Date();
    const monthlySales = {};
    for (let i = 5; i >= 0; i--) monthlySales[monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 15)))] = 0;
    payments.forEach(p => {
      const key = monthKey(p.receivedOn);
      if (key in monthlySales) monthlySales[key] += p.amount;
    });

    res.status(200).json({
      success: true,
      data: {
        totalOrders: orders.length,
        totalRevenue: payments.reduce((sum, p) => sum + p.amount, 0),
        pendingAmount,
        users,
        totalUsers: Object.values(users).reduce((a, b) => a + b, 0),
        pendingKyc, openComplaints, newEnquiries, newLeads, unassigned,
        stages,
        dues: dues.slice(0, 8),
        dueCount: dues.length,
        monthlySales
      }
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
