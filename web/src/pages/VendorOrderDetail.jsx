import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { LogOut, CheckCircle, Clock, Package, Truck } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

export default function VendorOrderDetail() {
  const { id } = useParams();
  const { user, logout } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        const foundOrder = res.data.data.find(o => o.id === id);
        setOrder(foundOrder);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) return <div className="p-20 text-center">Loading...</div>;
  if (!order) return <div className="p-20 text-center text-red-500">Order not found.</div>;

  const stages = ['ORDER_PLACED', 'PRODUCTION', 'DISPATCHED', 'INSTALLATION'];
  const currentStageIndex = stages.indexOf(order.status);

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <nav className="bg-navy text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-xl font-bold">Vendor Portal</h1>
        <div className="flex items-center gap-6">
          <Link to="/vendor" className="hover:text-brandBlue transition">My Jobs</Link>
          
          <div className="text-navy bg-white rounded-full p-1">
             <NotificationBell />
          </div>

          <div className="flex items-center gap-3 border-l border-gray-600 pl-4">
            <span className="text-sm">Hi, {user?.name}</span>
            <button onClick={logout} className="text-red-300 hover:text-red-100">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-8">
        <Link to="/vendor" className="text-brandBlue font-semibold mb-6 inline-block hover:underline">&larr; Back to Jobs</Link>
        
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-2xl font-bold text-navy">{order.orderNo}</h2>
              <p className="text-gray-500">Customer: {order.customer?.name || 'N/A'}</p>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
                {order.status.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* 4-Stage Tracker */}
          <div className="relative flex justify-between items-center mb-12 mt-8">
            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 z-0"></div>
            <div 
              className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-brandBlue z-0 transition-all duration-500" 
              style={{ width: `${(currentStageIndex / (stages.length - 1)) * 100}%` }}
            ></div>

            {stages.map((stage, index) => {
              const isCompleted = index <= currentStageIndex;
              const isCurrent = index === currentStageIndex;

              return (
                <div key={stage} className="relative z-10 flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 ${isCompleted ? 'bg-brandBlue border-brandBlue text-white' : 'bg-white border-gray-300 text-gray-300'}`}>
                    {index === 0 && <Clock size={18} />}
                    {index === 1 && <Package size={18} />}
                    {index === 2 && <Truck size={18} />}
                    {index === 3 && <CheckCircle size={18} />}
                  </div>
                  <span className={`mt-2 text-xs font-bold absolute top-12 w-32 text-center ${isCurrent ? 'text-brandBlue' : isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                    {stage.replace('_', ' ')}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Sirf Status Message, Koi Button Nahi */}
          <div className="mt-16 flex justify-center">
             {order.status === 'ORDER_PLACED' && (
                <div className="bg-blue-50 text-blue-700 px-6 py-3 rounded-xl font-bold">
                  Waiting for Admin to approve production.
                </div>
              )}
              {order.status === 'PRODUCTION' && (
                <div className="bg-yellow-50 text-yellow-700 px-6 py-3 rounded-xl font-bold">
                  Production in progress. Admin will mark it dispatched.
                </div>
              )}
              {(order.status === 'DISPATCHED' || order.status === 'INSTALLATION') && (
                <div className="bg-green-50 text-green-700 px-6 py-3 rounded-xl font-bold">
                  Your work is done. Thank you!
                </div>
              )}
          </div>

          <div className="mt-12 bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="font-bold text-navy mb-4">Order Items to Manufacture</h3>
            {order.items?.map((item) => (
              <div key={item.id} className="flex justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-semibold">{item.product?.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}