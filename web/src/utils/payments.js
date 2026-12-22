export const money = (n) => `₹ ${Number(n || 0).toLocaleString('en-IN')}`;
export const paidTotal = (order) => (order.payments || []).reduce((sum, p) => sum + p.amount, 0);
