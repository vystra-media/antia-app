import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function AdminCreateOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [installers, setInstallers] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [formData, setFormData] = useState({
    customerId: '', vendorId: '', installerId: '', 
    productId: '', quantity: 1, rate: 0, branchId: '80959c83-8678-4fc1-bb79-7bd6fdaad36f' // Nashik Branch Default
  });

  useEffect(() => {
    // Fetch users and products for dropdowns
    const fetchData = async () => {
      try {
        const [custRes, vendRes, instRes, prodRes] = await Promise.all([
          api.get('/users?role=CUSTOMER'),
          api.get('/users?role=VENDOR'),
          api.get('/users?role=INSTALLER'),
          api.get('/catalogue/products')
        ]);
        setCustomers(custRes.data.data);
        setVendors(vendRes.data.data);
        setInstallers(instRes.data.data);
        setProducts(prodRes.data.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const orderData = {
        customerId: formData.customerId,
        vendorId: formData.vendorId,
        installerId: formData.installerId,
        branchId: formData.branchId,
        totalAmount: formData.quantity * formData.rate,
        items: [{
          productId: formData.productId,
          quantity: Number(formData.quantity),
          rate: Number(formData.rate)
        }]
      };
      
      await api.post('/orders', orderData);
      alert('Order Created Successfully!');
      navigate('/admin/orders'); // Go back to orders list
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create order");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-navy">Create New Order</h2>
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Customer</label>
              <select required value={formData.customerId} onChange={(e) => setFormData({...formData, customerId: e.target.value})} className="w-full p-3 border rounded-lg bg-white">
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Vendor</label>
              <select required value={formData.vendorId} onChange={(e) => setFormData({...formData, vendorId: e.target.value})} className="w-full p-3 border rounded-lg bg-white">
                <option value="">Select Vendor</option>
                {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Installer (Optional)</label>
              <select value={formData.installerId} onChange={(e) => setFormData({...formData, installerId: e.target.value})} className="w-full p-3 border rounded-lg bg-white">
                <option value="">Select Installer</option>
                {installers.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Product</label>
              <select required value={formData.productId} onChange={(e) => setFormData({...formData, productId: e.target.value})} className="w-full p-3 border rounded-lg bg-white">
                <option value="">Select Product</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <input type="number" min="1" required value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="w-full p-3 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Rate (₹)</label>
              <input type="number" min="0" required value={formData.rate} onChange={(e) => setFormData({...formData, rate: e.target.value})} className="w-full p-3 border rounded-lg" />
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg flex justify-between items-center">
            <span className="font-semibold text-navy">Total Amount:</span>
            <span className="text-xl font-bold text-brandBlue">₹ {(formData.quantity * formData.rate).toLocaleString('en-IN')}</span>
          </div>

          <button type="submit" className="w-full bg-brandBlue text-white py-3 rounded-lg font-bold hover:bg-blue-600 transition mt-4">
            Create Order
          </button>
        </form>
      </div>
    </div>
  );
}