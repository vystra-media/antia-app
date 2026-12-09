import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Package, Clock, CheckCircle, Truck, Star } from 'lucide-react';
import CustomerFeedback from './CustomerFeedback';

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchMyOrders = async () => {
    try {
      const res = await api.get('/orders/my-orders');
      setOrders(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'ORDER_PLACED': return <Clock className="text-blue-500" />;
      case 'PRODUCTION': return <Package className="text-yellow-500" />;
      case 'DISPATCHED': return <Truck className="text-purple-500" />;
      case 'INSTALLATION': return <CheckCircle className="text-green-500" />;
      default: return <Clock className="text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy mb-6">My Orders</h2>

      {loading ? (
        <div className="text-center text-gray-500">Loading...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-8 rounded-xl text-center text-gray-500 shadow-sm">No orders yet.</div>
      ) : (
        <div className="grid gap-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gray-50 rounded-full">
                  {getStatusIcon(order.status)}
                </div>
                <div>
                  <Link to={`/customer/orders/${order.id}`} className="font-bold text-navy text-lg hover:text-brandBlue hover:underline transition">
                    {order.orderNo}
                  </Link>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="text-left md:text-right flex flex-col items-start md:items-end">
                <p className="text-lg font-bold text-gray-800">₹ {order.totalAmount.toLocaleString('en-IN')}</p>
                <span className="inline-block mt-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
                  {order.status.replace('_', ' ')}
                </span>
                
                {order.status === 'INSTALLATION' && (
                  <button 
                    onClick={() => setSelectedOrder(order.id)} 
                    className="mt-3 text-brandBlue font-semibold flex items-center gap-1 hover:underline text-sm"
                  >
                    <Star size={16} /> Give Feedback
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <CustomerFeedback 
          orderId={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
        />
      )}
    </div>
  );
}