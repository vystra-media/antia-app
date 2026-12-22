import Loader from '../components/Loader';
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Package, Clock, CheckCircle, Truck, LogOut } from 'lucide-react';

export default function CustomerDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        setOrders(res.data.data);
      } catch (error) {
        console.error("Failed to fetch orders", error);
      } finally {
        setLoading(false);
      }
    };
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
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-navy text-white p-4 shadow-md flex justify-between items-center">
        <h1 className="text-xl font-bold">Antia Customer Portal</h1>
        <div className="flex items-center gap-4">
          <span>Hi, {user?.name}</span>
          <button onClick={logout} className="text-red-300 hover:text-red-100 flex items-center gap-1">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-8">
        <h2 className="text-2xl font-bold text-navy mb-6">My Orders</h2>

        {loading ? (
          <Loader />
        ) : orders.length === 0 ? (
          <div className="bg-white p-8 rounded-xl text-center text-gray-500 shadow-sm">No orders yet.</div>
        ) : (
          <div className="grid gap-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gray-50 rounded-full">
                    {getStatusIcon(order.status)}
                  </div>
                  <div>
                    <h3 className="font-bold text-navy text-lg">{order.orderNo}</h3>
                    <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>
                
                <div className="text-left md:text-right">
                  <p className="text-lg font-bold text-gray-800">₹ {order.totalAmount.toLocaleString('en-IN')}</p>
                  <span className="inline-block mt-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}