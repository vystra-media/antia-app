import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { Package, Clock, CheckCircle, Truck, Star } from 'lucide-react';
import CustomerFeedback from './CustomerFeedback';

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const navigate = useNavigate();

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
      case 'ORDER_PLACED': return <Clock className="text-blue-500 w-5 h-5 md:w-6 md:h-6" />;
      case 'PRODUCTION': return <Package className="text-yellow-500 w-5 h-5 md:w-6 md:h-6" />;
      case 'DISPATCHED': return <Truck className="text-purple-500 w-5 h-5 md:w-6 md:h-6" />;
      case 'INSTALLATION': return <CheckCircle className="text-green-500 w-5 h-5 md:w-6 md:h-6" />;
      default: return <Clock className="text-gray-500 w-5 h-5 md:w-6 md:h-6" />;
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy mb-4">My Orders</h2>

      {orders.length === 0 ? (
        <div className="bg-white p-8 rounded-xl text-center text-gray-500 shadow-sm">No orders yet.</div>
      ) : (
        <div className="grid gap-4 md:gap-6">
          {orders.map((order) => (
            <div key={order.id} onClick={() => navigate(`/customer/orders/${order.id}`)} className="cursor-pointer bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition">
              
              <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
                <div className="p-2 md:p-3 bg-gray-50 rounded-full">
                  {getStatusIcon(order.status)}
                </div>
                <div>
                  <Link to={`/customer/orders/${order.id}`} onClick={(e) => e.stopPropagation()} className="font-bold text-navy text-base md:text-lg hover:text-brand hover:underline transition">
                    {order.orderNo}
                  </Link>
                  <p className="text-xs md:text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
              </div>
              
              <div className="text-left md:text-right flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 mt-2 md:mt-0">
                <div>
                  <p className="text-base md:text-lg font-bold text-gray-800">₹ {order.totalAmount.toLocaleString('en-IN')}</p>
                  <span className="inline-block mt-1 px-2 md:px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-[10px] md:text-xs font-bold">
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                
                {order.status === 'INSTALLATION' && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedOrder(order.id); }} 
                    className="mt-0 md:mt-3 text-brand font-semibold flex items-center gap-1 hover:underline text-xs md:text-sm bg-brandLight px-3 py-1.5 rounded-lg"
                  >
                    <Star size={14} /> Give Feedback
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