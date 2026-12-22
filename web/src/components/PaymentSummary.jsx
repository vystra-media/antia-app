import { money, paidTotal } from '../utils/payments';

export default function PaymentSummary({ order, children }) {
  const paid = paidTotal(order);
  const payments = [...(order.payments || [])].sort((a, b) => new Date(a.receivedOn) - new Date(b.receivedOn));
  const boxes = [['Total', order.totalAmount, 'text-navy'], ['Paid', paid, 'text-green-600'], ['Balance', Math.max(order.totalAmount - paid, 0), 'text-brand']];

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="font-bold text-navy">Payments</h3>
        {children}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {boxes.map(([label, value, colour]) => (
          <div key={label} className="min-w-0 bg-gray-50 rounded-xl px-1 py-3 text-center">
            <p className="text-xs text-gray-500">{label}</p>
            <p className={`font-bold whitespace-nowrap text-[13px] md:text-lg ${colour}`}>{money(value)}</p>
          </div>
        ))}
      </div>
      {payments.map((p) => (
        <div key={p.id} className="flex justify-between gap-3 py-2 border-b border-gray-100 last:border-0 text-sm">
          <div>
            <p className="text-navy font-semibold">{new Date(p.receivedOn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {p.mode}</p>
            {(p.reference || p.note) && <p className="text-gray-500">{[p.note, p.reference].filter(Boolean).join(' · ')}</p>}
          </div>
          <p className="font-bold text-green-600">{money(p.amount)}</p>
        </div>
      ))}
    </div>
  );
}
