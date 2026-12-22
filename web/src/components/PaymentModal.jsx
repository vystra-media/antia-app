import { useState } from 'react';
import api from '../api';
import { X } from 'lucide-react';
import { money, paidTotal } from '../utils/payments';

export default function PaymentModal({ order, onClose, onSaved }) {
  const balance = order.totalAmount - paidTotal(order);
  const [form, setForm] = useState({ amount: '', mode: 'CASH', reference: '', note: '' });
  const [saving, setSaving] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const input = 'w-full p-3 bg-white border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-brand';

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/orders/${order.id}/payments`, { ...form, amount: Number(form.amount) });
      await onSaved();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to add payment');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xl font-bold text-navy">Record Payment</h3>
          <button type="button" onClick={onClose}><X size={24} className="text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-600 mb-4">{order.orderNo} | Total {money(order.totalAmount)} | <b className="text-brand">Balance {money(balance)}</b></p>
        {balance <= 0 ? (
          <p className="bg-green-50 text-green-700 font-bold p-3 rounded-lg">This order is fully paid.</p>
        ) : (
          <form onSubmit={save} className="space-y-3">
            <input type="number" name="amount" required min="1" max={balance} step="any" value={form.amount} onChange={change} placeholder="Amount (₹)" className={input} />
            <select name="mode" value={form.mode} onChange={change} className={input}>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="BANK">Bank Transfer</option>
              <option value="CHEQUE">Cheque</option>
            </select>
            <input type="text" name="reference" value={form.reference} onChange={change} placeholder="UTR / Cheque no. (optional)" className={input} />
            <input type="text" name="note" value={form.note} onChange={change} placeholder="Note, e.g. Advance (optional)" className={input} />
            <button type="submit" disabled={saving} className="w-full bg-brand text-white py-3 rounded-lg font-bold disabled:opacity-60">{saving ? 'Saving...' : 'Save Payment'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
