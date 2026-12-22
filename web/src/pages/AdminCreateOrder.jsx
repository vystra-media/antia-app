import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput';
import api from '../api';

export default function AdminCreateOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [installers, setInstallers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const leadId = useSearchParams()[0].get('lead');
  const [lead, setLead] = useState(null);
  const [failed, setFailed] = useState(false);
  const [branches, setBranches] = useState([]);
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState('');
  const [formData, setFormData] = useState({ customerId: '', dealerId: '', installerId: '', branchId: '', expectedDeliveryDate: '' });
  const [items, setItems] = useState([{ productId: '', quantity: 1, rate: '' }]);
  const setItem = (index, key, value) => setItems(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  const total = items.reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.rate || 0), 0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, dealerRes, instRes, prodRes] = await Promise.all([
          api.get('/users?role=CUSTOMER'),
          api.get('/users?role=DEALER'),
          api.get('/users?role=INSTALLER'),
          api.get('/catalogue/products')
        ]);
        setCustomers(custRes.data.data.filter(u => u.isActive));
        setDealers(dealerRes.data.data.filter(d => d.isActive && d.dealerProfile?.kycStatus !== 'PENDING' && d.dealerProfile?.kycStatus !== 'REJECTED'));
        setInstallers(instRes.data.data.filter(u => u.isActive));
        setProducts(prodRes.data.data);
        setBranches((await api.get('/branches')).data.data);
        if (leadId) {
          // Won deal se aaye hain: customer, dealer aur amount pehle se bhar do
          const found = (await api.get('/leads')).data.data.find(l => l.id === leadId);
          if (!found || found.status !== 'WON' || found.order) return setFailed(true);
          setLead(found);
          const existing = custRes.data.data.find(u => u.phone === found.customerPhone);
          setFormData(f => ({ ...f, customerId: existing?.id || '', dealerId: found.dealerId || '', branchId: found.branchId || '' }));
          setItems([{ productId: '', quantity: 1, rate: found.dealValue || '' }]);
        }
      } catch (error) {
        console.error(error);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [leadId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/orders', {
        leadId,
        customerId: formData.customerId || null,
        newCustomer: lead && !formData.customerId ? { name: lead.customerName, phone: lead.customerPhone, password } : undefined,
        dealerId: formData.dealerId || null,
        installerId: formData.installerId || null,
        branchId: formData.branchId || undefined,
        expectedDeliveryDate: formData.expectedDeliveryDate || null,
        items: items.map(i => ({ productId: i.productId, quantity: Number(i.quantity), rate: Number(i.rate) })),
      });
      alert('Order Created Successfully!');
      navigate(leadId ? '/admin/leads?status=WON' : '/admin/orders');
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create order");
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading form..." />;

  if (failed) return <p className="p-8 text-center text-red-600">Could not open the order form. The order may already be created. Go back and refresh.</p>;

  const box = 'w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none';
  const label = 'block text-sm font-bold text-gray-700 mb-1';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-navy">Create New Order</h2>

      <div className="bg-white p-4 md:p-8 rounded-2xl shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-4">
          {lead && (
            <div className="bg-green-50 rounded-xl p-4 text-sm text-gray-700">
              <p className="font-bold text-navy">Won deal: {lead.customerName} · {lead.customerPhone}</p>
              <p>Requirement: {lead.requirement}</p>
              <p>Dealer: {lead.dealer?.name || 'No dealer (direct)'} · Deal amount: ₹ {Number(lead.dealValue).toLocaleString('en-IN')}</p>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {lead && !formData.customerId ? (
              <div>
                <label className={label}>New customer login password</label>
                <PasswordInput required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className={box} />
                <p className="text-xs text-gray-500 mt-1">An account will be created for {lead.customerName} with mobile {lead.customerPhone}.</p>
              </div>
            ) : (
              <div>
                <label className={label}>Customer</label>
                <select required disabled={Boolean(lead)} value={formData.customerId} onChange={(e) => setFormData({...formData, customerId: e.target.value})} className={box}>
                  <option value="">Select Customer</option>
                  {customers.concat(lead && !customers.some(c => c.id === formData.customerId) ? [{ id: formData.customerId, name: lead.customerName, phone: lead.customerPhone }] : []).map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
                </select>
              </div>
            )}
            {!lead && (
              <div>
                <label className={label}>Dealer (Optional)</label>
                <select value={formData.dealerId} onChange={(e) => setFormData({...formData, dealerId: e.target.value})} className={box}>
                  <option value="">Select Dealer</option>
                  {dealers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className={label}>Branch / Franchise</label>
              <select required disabled={Boolean(lead?.branchId)} value={formData.branchId} onChange={(e) => setFormData({...formData, branchId: e.target.value})} className={box}>
                <option value="">Select Branch</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}{b.marginPercent != null ? ` (Franchise ${b.marginPercent}%)` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Installer (Optional)</label>
              <select value={formData.installerId} onChange={(e) => setFormData({...formData, installerId: e.target.value})} className={box}>
                <option value="">Select Installer</option>
                {installers.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Expected delivery (Optional)</label>
              <input type="date" value={formData.expectedDeliveryDate} onChange={(e) => setFormData({...formData, expectedDeliveryDate: e.target.value})} className={box} />
            </div>
          </div>

          <p className="font-bold text-navy pt-2">Products</p>
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-2 md:grid-cols-[1fr_90px_130px_auto] gap-3 items-end border border-gray-100 rounded-xl p-3">
              <div className="col-span-2 md:col-span-1">
                <label className={label}>Product</label>
                <select required value={item.productId} onChange={(e) => setItem(index, 'productId', e.target.value)} className={box}>
                  <option value="">Select Product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>Qty</label>
                <input type="number" min="1" required value={item.quantity} onChange={(e) => setItem(index, 'quantity', e.target.value)} className={box} />
              </div>
              <div>
                <label className={label}>Rate (₹)</label>
                <input type="number" min="0" step="any" required value={item.rate} onChange={(e) => setItem(index, 'rate', e.target.value)} className={box} />
              </div>
              {items.length > 1 && <button type="button" onClick={() => setItems(items.filter((_, i) => i !== index))} className="col-span-2 md:col-span-1 py-3 text-red-600 font-bold text-sm">Remove</button>}
            </div>
          ))}
          <button type="button" onClick={() => setItems([...items, { productId: '', quantity: 1, rate: '' }])} className="text-brand font-bold text-sm">+ Add another product</button>

          <div className="p-4 bg-gray-50 rounded-xl flex justify-between items-center border">
            <span className="font-bold text-navy">Total Amount:</span>
            <span className="text-2xl font-bold text-brand">₹ {total.toLocaleString('en-IN')}</span>
          </div>
          {lead && total !== Number(lead.dealValue) && <p className="text-sm font-semibold text-yellow-700">The total and the deal amount ₹ {Number(lead.dealValue).toLocaleString('en-IN')} does not match. Please check the rates.</p>}

          <button type="submit" disabled={saving} className="w-full bg-brand text-white py-3 rounded-xl font-bold hover:bg-brandDark transition shadow-md shadow-brand/20 disabled:opacity-60">
            {saving ? 'Creating...' : 'Create Order'}
          </button>
        </form>
      </div>
    </div>
  );
}
