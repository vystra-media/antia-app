import { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import OrderTracker from '../components/OrderTracker';
import api from '../api';
import Loader from '../components/Loader';
import { AuthContext } from '../context/AuthContext';
import { money } from '../utils/payments';
import { Plus, X, Phone, ChevronDown, ChevronUp } from 'lucide-react';

const STATUS = {
  NEW: ['New', 'bg-blue-100 text-blue-700'],
  CONTACTED: ['Contacted', 'bg-yellow-100 text-yellow-700'],
  QUOTED: ['Quotation given', 'bg-purple-100 text-purple-700'],
  WON: ['Deal Won', 'bg-green-100 text-green-700'],
  LOST: ['Lost', 'bg-red-100 text-red-700'],
};
const input = 'w-full p-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-brand';
const EMPTY = { customerName: '', customerPhone: '', city: '', requirement: '' };
const date = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const commissionText = (amount, paid) => (amount ? `${money(amount)} · ${paid ? 'Paid' : 'Pending'}` : 'Not decided yet');

function LeadCard({ lead, role, salesPeople, branches, reload }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    status: lead.status, note: '', dealValue: lead.dealValue ?? '',
    dealerCommission: lead.dealerCommission ?? '', salesCommission: lead.salesCommission ?? '',
  });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const locked = role !== 'ADMIN' && ['WON', 'LOST'].includes(lead.status);

  const patch = async (body) => {
    try {
      await api.patch(`/leads/${lead.id}`, body);
      await reload();
      return true;
    } catch (error) { alert(error.response?.data?.message || 'Failed to update lead'); return false; }
  };

  const save = async (e) => {
    e.preventDefault();
    const body = { status: form.status, note: form.note, dealValue: form.dealValue };
    if (role === 'ADMIN' && form.status === 'WON') Object.assign(body, { dealerCommission: form.dealerCommission, salesCommission: form.salesCommission });
    if (await patch(body)) setForm(f => ({ ...f, note: '' }));
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0">
          <p className="font-bold text-navy">{lead.customerName}</p>
          <p className="text-sm text-gray-500">{lead.customerPhone}{lead.city ? ` · ${lead.city}` : ''}</p>
        </div>
        <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${STATUS[lead.status]?.[1]}`}>{STATUS[lead.status]?.[0] || lead.status}</span>
      </div>
      <p className="text-sm text-gray-700 mt-2">{lead.requirement}</p>
      <div className="text-xs text-gray-500 mt-2 space-y-0.5">
        <p>Added on {date(lead.createdAt)}</p>
        {role === 'ADMIN' && <p>Branch: <b className="text-navy">{lead.branch || 'Not set'}</b></p>}
        {role !== 'DEALER' && <p>Dealer: <b className="text-navy">{lead.dealer?.name || 'No dealer (direct)'}</b></p>}
        {role !== 'SALES' && <p>Sales: <b className="text-navy">{lead.sales?.name || 'Not assigned yet'}</b></p>}
        {lead.dealValue > 0 && <p>Deal amount: <b className="text-navy">{money(lead.dealValue)}</b></p>}
      </div>

      {lead.status === 'WON' && (
        <div className="mt-3 bg-green-50 rounded-xl p-3 text-sm space-y-2">
          {[['DEALER', 'Dealer commission', 'dealerCommission'], ['SALES', 'Sales commission', 'salesCommission']]
            .filter(([who]) => (role === 'ADMIN' && (who === 'SALES' || lead.dealerId)) || role === who || (role === 'FRANCHISE' && (who === 'SALES' || lead.dealerId)))
            .map(([who, label, field]) => (
              <div key={field} className="flex items-center justify-between gap-2">
                <span className="text-gray-700">{['ADMIN', 'FRANCHISE'].includes(role) ? label : 'Your commission'}: <b className="text-navy">{commissionText(lead[field], lead[`${field}Paid`])}</b></span>
                {role === 'ADMIN' && lead[field] > 0 && (
                  <button type="button" onClick={() => patch({ [`${field}Paid`]: !lead[`${field}Paid`] })} className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-green-600 text-green-700 text-xs font-bold">
                    {lead[`${field}Paid`] ? 'Mark pending' : 'Mark paid'}
                  </button>
                )}
              </div>
            ))}
        </div>
      )}

      {lead.order && (
        <div className="mt-3 border border-gray-100 rounded-xl p-3 space-y-3">
          <div className="flex justify-between items-center gap-2 text-sm">
            <p className="font-bold text-navy">Order {lead.order.orderNo}</p>
            {role === 'ADMIN' && <Link to={`/admin/orders/${lead.order.id}`} className="text-brand font-bold">Open</Link>}
          </div>
          {lead.order.expectedDeliveryDate && <p className="text-xs text-gray-500">Expected delivery: {date(lead.order.expectedDeliveryDate)}</p>}
          {lead.order.status === 'CANCELLED'
            ? <p className="text-sm font-bold text-red-700">Order cancelled</p>
            : <OrderTracker order={lead.order} vertical />}
          {lead.order.installationCompleted && <p className="text-sm font-bold text-green-700">✓ Installation complete</p>}
        </div>
      )}
      {role === 'ADMIN' && lead.status === 'WON' && !lead.order && (
        <Link to={`/admin/create-order?lead=${lead.id}`} className="block text-center mt-3 bg-brand text-white py-2.5 rounded-lg font-bold text-sm">Create Order</Link>
      )}

      <div className="flex gap-2 mt-3">
        {role !== 'DEALER' && <a href={`tel:${lead.customerPhone}`} className="px-3 py-2 rounded-lg bg-brandLight text-brand text-sm font-bold flex items-center gap-1"><Phone size={14} /> Call</a>}
        <button type="button" onClick={() => setOpen(!open)} className="flex-1 px-3 py-2 rounded-lg bg-gray-100 text-navy text-sm font-bold flex items-center justify-center gap-1">
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />} {role === 'DEALER' || locked ? 'History' : 'Update / History'}
        </button>
      </div>

      {open && (
        <div className="mt-3 border-t border-gray-100 pt-3 space-y-3">
          {role === 'ADMIN' && !lead.order && (
            <label className="block text-xs font-bold text-gray-500">Branch / Franchise
              <select value={lead.branchId || ''} onChange={(e) => patch({ branchId: e.target.value })} className={`${input} mt-1`}>
                <option value="">Not set</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
          )}
          {role === 'ADMIN' && (
            <label className="block text-xs font-bold text-gray-500">Sales Manager
              <select value={lead.salesId || ''} onChange={(e) => patch({ salesId: e.target.value })} className={`${input} mt-1`}>
                <option value="">Not assigned</option>
                {salesPeople.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          )}
          {role !== 'DEALER' && !locked && (
            <form onSubmit={save} className="space-y-2">
              <select name="status" value={form.status} onChange={change} className={input}>
                {Object.entries(STATUS).map(([value, [label]]) => <option key={value} value={value}>{label}</option>)}
              </select>
              {['QUOTED', 'WON'].includes(form.status) && (
                <input type="number" name="dealValue" min="0" required={form.status === 'WON'} value={form.dealValue} onChange={change} placeholder="Deal amount (₹)" className={input} />
              )}
              {role === 'ADMIN' && form.status === 'WON' && (
                <div className="grid grid-cols-2 gap-2">
                  {lead.dealerId && <input type="number" name="dealerCommission" min="0" value={form.dealerCommission} onChange={change} placeholder="Dealer commission ₹" className={input} />}
                  <input type="number" name="salesCommission" min="0" value={form.salesCommission} onChange={change} placeholder="Sales commission ₹" className={input} />
                </div>
              )}
              <textarea name="note" rows="2" value={form.note} onChange={change} placeholder="Follow-up note (e.g. site visit on Friday)" className={input} />
              <button type="submit" className="w-full bg-brand text-white py-2.5 rounded-lg font-bold text-sm">Save</button>
            </form>
          )}
          <ul className="space-y-2">
            {[...(lead.history || [])].reverse().map((h, i) => (
              <li key={i} className="text-xs border-l-2 border-brand pl-2">
                <p className="text-navy">{h.text}</p>
                <p className="text-gray-400">{h.by} · {new Date(h.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Leads() {
  const { user } = useContext(AuthContext);
  const role = user.role;
  const [leads, setLeads] = useState(null);
  const [failed, setFailed] = useState(false);
  const [salesPeople, setSalesPeople] = useState([]);
  const [branches, setBranches] = useState([]);
  const [params, setParams] = useSearchParams();
  const filter = params.get('status') || 'ALL';
  const [form, setForm] = useState(null);

  const reload = async () => {
    try {
      const res = await api.get('/leads');
      setLeads(res.data.data);
      setFailed(false);
    } catch (error) { console.error(error); setFailed(true); }
  };

  useEffect(() => {
    reload();
    if (role === 'ADMIN') {
      api.get('/users?role=SALES').then(res => setSalesPeople(res.data.data.filter(u => u.isActive))).catch(console.error);
      api.get('/branches').then(res => setBranches(res.data.data)).catch(console.error);
    }
  }, [role]);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leads', form);
      setForm(null);
      await reload();
    } catch (error) { alert(error.response?.data?.message || 'Failed to add lead'); }
  };

  if (failed) return <p className="p-8 text-center text-red-600">Could not load leads. Please refresh.</p>;
  if (!leads) return <Loader text="Loading leads..." />;

  const won = leads.filter(l => l.status === 'WON');
  const commission = (paid) => won.reduce((sum, l) => sum
    + (l.dealerCommission && l.dealerCommissionPaid === paid ? l.dealerCommission : 0)
    + (l.salesCommission && l.salesCommissionPaid === paid ? l.salesCommission : 0), 0);
  const tiles = [
    ['Open leads', leads.filter(l => !['WON', 'LOST'].includes(l.status)).length],
    ['Deals won', `${won.length} · ${money(won.reduce((s, l) => s + (l.dealValue || 0), 0))}`],
    ['Commission pending', money(commission(false))],
    ['Commission paid', money(commission(true))],
  ];
  const shown = leads.filter(l => filter === 'ALL' || l.status === filter);

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="text-xl md:text-2xl font-bold text-navy">{role === 'DEALER' ? 'My Leads' : 'Leads & Deals'}</h2>
        <button onClick={() => setForm(EMPTY)} className="bg-brand text-white px-4 py-2.5 rounded-lg font-bold flex items-center gap-2"><Plus size={18} /> Add Lead</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-lg font-bold text-navy break-words">{value}</p>
          </div>
        ))}
      </div>

      <div className="chips flex flex-wrap gap-2">
        {[['ALL', 'All'], ...Object.entries(STATUS).map(([k, [label]]) => [k, label])].map(([value, label]) => (
          <button key={value} onClick={() => setParams(value === 'ALL' ? {} : { status: value })} className={`px-3 py-1.5 rounded-full text-sm font-semibold ${filter === value ? 'bg-brand text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>
            {label} ({value === 'ALL' ? leads.length : leads.filter(l => l.status === value).length})
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">No leads here yet.</p>}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 items-start">
        {shown.map(lead => <LeadCard key={lead.id} lead={lead} role={role} salesPeople={salesPeople} branches={branches} reload={reload} />)}
      </div>

      {form && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={add} className="bg-white p-5 rounded-2xl shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-navy">Add Lead</h3>
              <button type="button" onClick={() => setForm(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            <input required placeholder="Customer name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className={input} />
            <input required type="tel" placeholder="Customer mobile (10 digits)" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} className={input} />
            <input placeholder="City / area" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={input} />
            {role === 'ADMIN' && (
              <select value={form.branchId || ''} onChange={(e) => setForm({ ...form, branchId: e.target.value })} className={input}>
                <option value="">Branch / Franchise (not set)</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            )}
            <textarea required rows="3" placeholder="Requirement (e.g. 4 FRP doors, 2 windows)" value={form.requirement} onChange={(e) => setForm({ ...form, requirement: e.target.value })} className={input} />
            <button type="submit" className="w-full bg-brand text-white py-3 rounded-lg font-bold">Save Lead</button>
          </form>
        </div>
      )}
    </div>
  );
}
