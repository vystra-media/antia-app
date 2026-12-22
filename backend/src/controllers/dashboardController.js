import prisma from '../utils/prisma.js';

export const getAdminSummary = async (req, res) => {
  try {
    const totalOrders = await prisma.order.count();
    const totalUsers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
    const totalDealers = await prisma.user.count({ where: { role: 'DEALER' } });
    const openComplaints = await prisma.complaint.count({ where: { status: 'OPEN' } });
    
    const payments = await prisma.payment.aggregate({ _sum: { amount: true } });

    const ordersByStage = await prisma.order.groupBy({
      by: ['status'],
      _count: { status: true }
    });

    const allPayments = await prisma.payment.findMany({ select: { amount: true, receivedOn: true } });
    const monthlySales = {};
    allPayments.forEach(p => {
      const month = p.receivedOn.toLocaleString('default', { month: 'short' });
      monthlySales[month] = (monthlySales[month] || 0) + p.amount;
    });

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalUsers,
        totalDealers, // Naya
        openComplaints,
        totalRevenue: payments._sum.amount || 0,
        ordersByStage,
        monthlySales
      }
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};