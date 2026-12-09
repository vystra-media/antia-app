import prisma from '../utils/prisma.js';

export const getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        order: { select: { orderNo: true, customer: { select: { name: true } } } }
      },
      orderBy: { receivedOn: 'desc' }
    });
    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePayment = async (req, res) => {
  try {
    const paymentId = req.params.id;
    const payment = await prisma.payment.delete({ where: { id: paymentId } });
    
    const allPayments = await prisma.payment.aggregate({
      where: { orderId: payment.orderId },
      _sum: { amount: true }
    });
    const totalPaid = allPayments._sum.amount || 0;
    const order = await prisma.order.findUnique({ where: { id: payment.orderId } });
    
    let newPaymentStatus = 'UNPAID';
    if (totalPaid > 0 && totalPaid < order.totalAmount) newPaymentStatus = 'PARTIAL';
    if (totalPaid >= order.totalAmount) newPaymentStatus = 'PAID';

    await prisma.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: newPaymentStatus }
    });

    res.status(200).json({ success: true, message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};