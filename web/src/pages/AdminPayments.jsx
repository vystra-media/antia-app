import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import api from '../api';
import { IndianRupee, Trash2, Search, TrendingUp } from 'lucide-react';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments');
      setPayments(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this payment record? This will update the order's payment status.")) {
      try {
        await api.delete(`/payments/${id}`);
        fetchPayments();
      } catch (error) {
        alert("Failed to delete payment");
      }
    }
  };

  // Total Revenue Calculate karo
  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

  // Search Filter
  const filteredPayments = payments.filter(p => 
    p.order?.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.order?.customer?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader text="Loading payments..." />;

  return (
    <div className="space-y-6">
      
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-navy">Payment Records</h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-4 rounded-xl text-white bg-green-500">
            <IndianRupee size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
            <h3 className="text-2xl font-bold text-navy">₹ {totalRevenue.toLocaleString('en-IN')}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-4 rounded-xl text-white bg-brand">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Transactions</p>
            <h3 className="text-2xl font-bold text-navy">{payments.length}</h3>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* Search Bar */}
        <div className="p-4 border-b border-gray-100 flex justify-end">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search order or customer..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
            />
          </div>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {filteredPayments.length === 0 && <p className="p-8 text-center text-gray-500">No payments found.</p>}
          {filteredPayments.map((payment) => (
            <div key={payment.id} className="p-4 flex justify-between gap-3">
              <div>
                <p className="font-bold text-brand">{payment.order?.orderNo}</p>
                <p className="text-sm text-gray-800">{payment.order?.customer?.name}</p>
                <p className="text-xs text-gray-500">{new Date(payment.receivedOn).toLocaleDateString('en-IN')} · {payment.mode}{payment.reference ? ` · ${payment.reference}` : ''}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-600">₹ {payment.amount.toLocaleString('en-IN')}</p>
                <button onClick={() => handleDelete(payment.id)} className="mt-2 text-red-500 bg-red-50 p-2 rounded-lg" title="Delete Payment"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-4 font-semibold">Date & Time</th>
                <th className="p-4 font-semibold">Order No</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Mode</th>
                <th className="p-4 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">No payments found.</td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50 transition">
                    <td className="p-4 text-gray-600 text-sm">
                      <div className="font-medium text-navy">{new Date(payment.receivedOn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      <div className="text-xs">{new Date(payment.receivedOn).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</div>
                    </td>
                    <td className="p-4 font-medium text-brand">{payment.order?.orderNo}</td>
                    <td className="p-4 text-gray-800">{payment.order?.customer?.name}</td>
                    <td className="p-4 font-bold text-green-600">₹ {payment.amount.toLocaleString('en-IN')}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-md">
                        {payment.mode}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleDelete(payment.id)} 
                        className="text-red-500 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition" 
                        title="Delete Payment"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}