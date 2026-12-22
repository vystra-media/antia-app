import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Plus, X, Pencil, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../api';
import Loader from '../components/Loader';
import PasswordInput from '../components/PasswordInput';
import OrderTracker from '../components/OrderTracker';
import { AuthContext } from '../context/AuthContext';
import { money } from '../utils/payments';

const input = 'w-full p-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-brand';
const rs = (n) => money(n || 0);
const Tile = ({ label, value }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-lg font-bold text-navy break-words">{value}</p>
  </div>
);

function OrderRow({ order, isAdmin, isFranchise, onPayout }) {
  const [open, setOpen] = useState(false);
  const due = order.net - order.paid;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-2 text-sm">
      <div className="flex justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold text-navy">{order.orderNo} · {order.customer?.name}</p>
          <p className="text-gray-500">{order.status.replace('_', ' ')}{order.installationCompleted ? ' · Installation complete' : ''}</p>
        </div>
        {isAdmin && <Link to={`/admin/orders/${order.id}`} className="shrink-0 text-brand font-bold">Open</Link>}
      </div>
      <p className="text-gray-700">Order amount: <b>{rs(order.total)}</b> · Received from customer: <b>{rs(order.received)}</b></p>
      {isFranchise && order.status !== 'CANCELLED' && order.percent != null && (
        <div className="bg-green-50 rounded-xl p-3 space-y-1">
          <p>Franchise share ({order.percent}%): <b>{rs(order.share)}</b></p>
          <p>Dealer + Sales commission: <b>- {rs(order.commissions)}</b></p>
          <p className="text-navy">Payable to franchise: <b>{rs(order.net)}</b></p>
          <p>Paid: <b>{rs(order.paid)}</b> · Due: <b>{rs(due)}</b></p>
          {isAdmin && due > 0 && <button onClick={() => onPayout(order, true)} className="mt-1 px-3 py-1.5 rounded-lg bg-white border border-green-600 text-green-700 text-xs font-bold">Mark {rs(order.net)} paid</button>}
          {isAdmin && order.paid > 0 && <button onClick={() => onPayout(order, false)} className="mt-1 ml-2 px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-gray-600 text-xs font-bold">Undo paid</button>}
        </div>
      )}
      {order.status !== 'CANCELLED' && (
        <button onClick={() => setOpen(!open)} className="w-full py-2 rounded-lg bg-gray-100 text-navy font-bold flex items-center justify-center gap-1">
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />} Tracker
        </button>
      )}
      {open && <OrderTracker order={order} vertical />}
    </div>
  );
}

export default function Franchise() {
  const { user } = useContext(AuthContext);
  const isAdmin = user.role === 'ADMIN';
  const [branches, setBranches] = useState(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState('');
  const [form, setForm] = useState(null);

  const reload = async () => {
    try {
      setBranches((await api.get('/branches/report')).data.data);
      setFailed(false);
    } catch (error) { console.error(error); setFailed(true); }
  };
  useEffect(() => { reload(); }, []);

  const save = async (e) => {
    e.preventDefault();
    const { id, type, name, marginPercent, ownerName, phone, password } = form;
    try {
      if (id) await api.patch(`/branches/${id}`, { name, marginPercent: type === 'franchise' ? marginPercent : undefined });
      else await api.post('/branches', { name, marginPercent, owner: type === 'franchise' ? { name: ownerName, phone, password } : undefined });
      setForm(null);
      await reload();
    } catch (error) { alert(error.response?.data?.message || 'Failed to save'); }
  };

  const payout = async (order, paid) => {
    if (!window.confirm(paid ? `Mark ${rs(order.net)} as paid to the franchise for ${order.orderNo}?` : 'Mark this as not paid?')) return;
    try {
      await api.patch(`/branches/orders/${order.id}/payout`, { paid });
      await reload();
    } catch (error) { alert(error.response?.data?.message || 'Failed to update'); }
  };

  if (failed) return <p className="p-8 text-center text-red-600">Could not load. Please refresh.</p>;
  if (!branches) return <Loader text="Loading..." />;

  const current = branches.find(b => b.id === selected) || branches[0];
  if (!current && !isAdmin) return <p className="p-8 text-center text-gray-500">Your account has no franchise yet. Please contact Admin.</p>;
  const isFranchise = current?.marginPercent != null;
  const field = (key, placeholder, props = {}) => <input required placeholder={placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={input} {...props} />;
  const blank = { type: 'franchise', name: '', marginPercent: 25, ownerName: '', phone: '', password: '' };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="text-xl md:text-2xl font-bold text-navy">{isAdmin ? 'Branches & Franchise' : current.name}</h2>
        {isAdmin && <button onClick={() => setForm(blank)} className="bg-brand text-white px-4 py-2.5 rounded-lg font-bold flex items-center gap-2"><Plus size={18} /> Add Branch / Franchise</button>}
      </div>

      {isAdmin && (
        <div className="chips flex flex-wrap gap-2">
          {branches.map(b => (
            <button key={b.id} onClick={() => setSelected(b.id)} className={`px-3 py-1.5 rounded-full text-sm font-semibold ${current?.id === b.id ? 'bg-brand text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>
              {b.name}{b.marginPercent != null ? ` (Franchise ${b.marginPercent}%)` : ''}
            </button>
          ))}
        </div>
      )}

      {current && (
        <>
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
              <span>{current.owner ? `Owner: ${current.owner.name} (${current.owner.phone})` : isFranchise ? 'No owner login' : 'Antia company branch'} · Sales: {current.sales} · Dealers: {current.dealers}</span>
              <button onClick={() => setForm({ ...blank, id: current.id, type: isFranchise ? 'franchise' : 'own', name: current.name, marginPercent: current.marginPercent ?? 25 })} className="flex items-center gap-1 text-brand font-bold"><Pencil size={14} /> Edit</button>
            </div>
          )}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Tile label="Open leads" value={current.openLeads} />
            <Tile label="Deals won" value={current.wonLeads} />
            <Tile label="Orders" value={current.orderCount} />
            <Tile label="Total sales" value={rs(current.total)} />
            {isFranchise && (
              <>
                <Tile label="Franchise share (as per each order)" value={rs(current.share)} />
                <Tile label="Dealer + Sales commission" value={rs(current.commissions)} />
                <Tile label="Paid to franchise" value={rs(current.paid)} />
                <Tile label="Amount due" value={rs(current.due)} />
              </>
            )}
          </div>
          <h3 className="font-bold text-navy">Orders</h3>
          {current.orders.length === 0 && <p className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">No orders yet.</p>}
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 items-start">
            {current.orders.map(o => <OrderRow key={o.id} order={o} isAdmin={isAdmin} isFranchise={isFranchise} onPayout={payout} />)}
          </div>
        </>
      )}

      {form && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={save} className="bg-white p-5 rounded-2xl shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-navy">{form.id ? 'Edit' : 'Add Branch / Franchise'}</h3>
              <button type="button" onClick={() => setForm(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            {!form.id && (
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={input}>
                <option value="franchise">Franchise (separate owner)</option>
                <option value="own">Antia company branch</option>
              </select>
            )}
            {field('name', 'Name (e.g. Nashik, Pune, Sinnar Franchise)')}
            {form.type === 'franchise' && (
              <label className="block text-xs font-bold text-gray-500">Franchise margin %
                {field('marginPercent', '25', { type: 'number', min: 0, max: 100, step: 'any' })}
              </label>
            )}
            {form.type === 'franchise' && !form.id && (
              <>
                {field('ownerName', 'Owner name')}
                {field('phone', 'Owner mobile (login)', { type: 'tel' })}
                <PasswordInput required minLength={6} autoComplete="new-password" placeholder="Login password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={input} />
              </>
            )}
            <button type="submit" className="w-full bg-brand text-white py-3 rounded-lg font-bold">Save</button>
          </form>
        </div>
      )}
    </div>
  );
}
