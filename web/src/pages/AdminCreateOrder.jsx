import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function AdminCreateOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [installers, setInstallers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    customerId: '', dealerId: '', installerId: '', 
    productId: '', quantity: 1, rate: 0
  });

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
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const orderData = {
        customerId: formData.customerId,
        dealerId: formData.dealerId || null,
        installerId: formData.installerId || null, 
        totalAmount: formData.quantity * formData.rate,
        items: [{
          productId: formData.productId,
          quantity: Number(formData.quantity),
          rate: Number(formData.rate)
        }]
      };
      
      await api.post('/orders', orderData);
      alert('Order Created Successfully!');
      navigate('/admin/orders');
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create order");
    }
  };

  if (loading) return <Loader text="Loading form..." />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-navy">Create New Order</h2>
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Customer</label>
              <select required value={formData.customerId} onChange={(e) => setFormData({...formData, customerId: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none">
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Dealer (Optional)</label>
              <select value={formData.dealerId} onChange={(e) => setFormData({...formData, dealerId: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none">
                <option value="">Select Dealer</option>
                {dealers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Installer (Optional)</label>
              <select value={formData.installerId} onChange={(e) => setFormData({...formData, installerId: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none">
                <option value="">Select Installer</option>
                {installers.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Product</label>
              <select required value={formData.productId} onChange={(e) => setFormData({...formData, productId: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none">
                <option value="">Select Product</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Quantity</label>
              <input type="number" min="1" required value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Rate (₹)</label>
              <input type="number" min="0" required value={formData.rate} onChange={(e) => setFormData({...formData, rate: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none" />
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-xl flex justify-between items-center border">
            <span className="font-bold text-navy">Total Amount:</span>
            <span className="text-2xl font-bold text-brand">₹ {(formData.quantity * formData.rate).toLocaleString('en-IN')}</span>
          </div>

          <button type="submit" className="w-full bg-brand text-white py-3 rounded-xl font-bold hover:bg-brandDark transition mt-4 shadow-md shadow-brand/20">
            Create Order
          </button>
        </form>
      </div>
    </div>
  );
}