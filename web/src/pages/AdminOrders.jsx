import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import PaymentModal from '../components/PaymentModal';
import { money, paidTotal } from '../utils/payments';
import { Plus, IndianRupee, Trash2, Filter, ChevronDown } from 'lucide-react';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  // Modals & Filters
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrder, setUpdatingOrder] = useState(null);
  
  // Custom Dropdown State
  const [statusFilter, setStatusFilter] = useState(useSearchParams()[0].get('status') || 'ALL');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filterOptions = [
    { label: 'All Orders', value: 'ALL' },
    { label: 'Order Placed', value: 'ORDER_PLACED' },
    { label: 'Production', value: 'PRODUCTION' },
    { label: 'Dispatched', value: 'DISPATCHED' },
    { label: 'Installation', value: 'INSTALLATION' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data.data);
      setFilteredOrders(res.data.data);
    } catch (error) {
      console.error("Failed to fetch orders", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  useEffect(() => {
    if (statusFilter === 'ALL') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(o => o.status === statusFilter));
    }
  }, [statusFilter, orders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrder(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus, note: 'Status updated by Admin' });
      fetchOrders();
    } catch (error) {
      alert("Failed to update status");
    }
    setUpdatingOrder(null);
  };

  const handleDeleteOrder = async (id, orderNo) => {
    if (window.confirm(`Are you sure you want to delete order ${orderNo}?`)) {
      try {
        await api.delete(`/orders/${id}`);
        fetchOrders();
      } catch (error) {
        alert("Failed to delete order");
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'ORDER_PLACED': return 'bg-blue-100 text-blue-700';
      case 'PRODUCTION': return 'bg-yellow-100 text-yellow-700';
      case 'DISPATCHED': return 'bg-purple-100 text-purple-700';
      case 'INSTALLATION': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-navy">All Orders</h2>
        
        <div className="flex flex-wrap items-center gap-4">
          
          {/* CUSTOM DROPDOWN FILTER */}
          <div className="relative">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-lg border border-gray-200 shadow-sm hover:border-brand transition min-w-[150px] justify-between"
            >
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <Filter size={18} className="text-brand" />
                <span>{filterOptions.find(opt => opt.value === statusFilter)?.label}</span>
              </div>
              <ChevronDown size={16} className={`text-gray-500 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isFilterOpen && (
              <>
                {/* Click outside to close overlay */}
                <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)}></div>
                
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-20 py-2">
                  {filterOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setStatusFilter(option.value);
                        setIsFilterOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm font-medium transition ${
                        statusFilter === option.value 
                        ? 'bg-brandLight text-brand' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-brand'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button 
            onClick={() => navigate('/admin/create-order')} 
            className="bg-brand text-white px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-brandDark transition shadow-md shadow-brand/20 font-semibold"
          >
            <Plus size={18} /> Create Order
          </button>
        </div>
      </div>

      <div className="md:hidden grid gap-3">
        {filteredOrders.length === 0 && <p className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">No orders found for this filter.</p>}
        {filteredOrders.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
            <Link to={`/admin/orders/${order.id}`} className="flex justify-between items-start gap-3">
              <div className="min-w-0">
                <p className="font-bold text-navy">{order.orderNo}</p>
                <p className="text-sm text-gray-600 truncate">{order.customer?.name} · {order.customer?.phone}</p>
              </div>
              <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>{order.status.replace('_', ' ')}</span>
            </Link>
            <div className="flex justify-between items-end gap-3">
              <p className="text-lg font-bold text-navy">{money(order.totalAmount)}</p>
              <p className={`text-xs font-bold ${order.totalAmount > paidTotal(order) ? 'text-brand' : 'text-green-700'}`}>
                {order.totalAmount > paidTotal(order) ? `Balance ${money(order.totalAmount - paidTotal(order))}` : 'Fully paid'}
              </p>
            </div>
            <div className="flex gap-2">
              <select aria-label="Change stage" value={order.status} disabled={updatingOrder === order.id} onChange={(e) => handleStatusChange(order.id, e.target.value)} className="flex-1 min-w-0 h-11 px-2 border border-gray-200 rounded-lg bg-white">
                {filterOptions.filter(o => o.value !== 'ALL' && (o.value !== 'CANCELLED' || order.status === 'CANCELLED')).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <button aria-label="Add payment" onClick={() => { setSelectedOrder(order); setShowPaymentModal(true); }} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg bg-brandLight text-brand"><IndianRupee size={18} /></button>
              <button aria-label="Delete order" onClick={() => handleDeleteOrder(order.id, order.orderNo)} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg bg-red-50 text-red-500"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-4 font-semibold">Order No</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Payment</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-navy">
                    <Link to={`/admin/orders/${order.id}`} className="hover:text-brand hover:underline">
                      {order.orderNo}
                    </Link>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-gray-800">{order.customer?.name}</div>
                    <div className="text-xs text-gray-500">{order.customer?.phone}</div>
                  </td>
                  <td className="p-4 font-semibold">₹ {order.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-bold ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : order.paymentStatus === 'PARTIAL' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                      {order.paymentStatus}
                    </span>
                    {order.totalAmount > paidTotal(order) && <div className="text-xs text-gray-500 mt-1">Balance {money(order.totalAmount - paidTotal(order))}</div>}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-2">
                       <span className={`inline-block w-fit px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                        {order.status.replace('_', ' ')}
                      </span>
                      <select 
                        onChange={(e) => handleStatusChange(order.id, e.target.value)} 
                        value={order.status} 
                        disabled={updatingOrder === order.id} 
                        className="text-xs p-1 border border-gray-200 rounded bg-white outline-none cursor-pointer hover:border-brand"
                      >
                        <option value="ORDER_PLACED">Order Placed</option>
                        <option value="PRODUCTION">Production</option>
                        <option value="DISPATCHED">Dispatched</option>
                        <option value="INSTALLATION">Installation</option>
                      </select>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3 justify-center">
                      <button 
                        onClick={() => { setSelectedOrder(order); setShowPaymentModal(true); }} 
                        className="text-brand bg-brandLight hover:bg-red-100 p-2 rounded-lg transition" 
                        title="Add Payment"
                      >
                        <IndianRupee size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteOrder(order.id, order.orderNo)} 
                        className="text-red-500 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition" 
                        title="Delete Order"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    No orders found for this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showPaymentModal && (
        <PaymentModal order={selectedOrder} onClose={() => setShowPaymentModal(false)} onSaved={fetchOrders} />
      )}
    </div>
  );
}