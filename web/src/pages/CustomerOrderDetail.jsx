import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { LogOut, CheckCircle, Clock, Package, Truck } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

export default function CustomerOrderDetail() {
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
  const stageDate = (stage) => {
    const entry = order.statusHistory?.filter(h => h.toStatus === stage).pop();
    return entry ? new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : null;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <nav className="bg-navy text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-xl font-bold">Antia Interiors</h1>
        <div className="flex items-center gap-6">
          <Link to="/customer" className="hover:text-brandBlue transition">Home</Link>
          <Link to="/customer/orders" className="text-brandBlue font-semibold border-b-2 border-brandBlue">My Orders</Link>
          <Link to="/customer/complaints" className="hover:text-brandBlue transition">Complaints</Link>
          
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
        <Link to="/customer/orders" className="text-brandBlue font-semibold mb-6 inline-block hover:underline">&larr; Back to Orders</Link>
        
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-2xl font-bold text-navy">{order.orderNo}</h2>
              <p className="text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-brandBlue">₹ {order.totalAmount.toLocaleString('en-IN')}</p>
              <p className={`text-sm font-bold ${order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-red-500'}`}>
                {order.paymentStatus}
              </p>
            </div>
          </div>

          {order.status === 'CANCELLED' && (
            <p className="bg-red-50 text-red-600 font-bold p-4 rounded-xl">This order has been cancelled.</p>
          )}

          {/* 4-Stage Tracker (View Only) */}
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
                    {isCompleted && <span className="block font-normal text-gray-500">{stageDate(stage)}</span>}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-16 bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="font-bold text-navy mb-4">Order Details</h3>
            {order.items?.map((item) => (
              <div key={item.id} className="flex flex-col py-3 border-b last:border-0">
                <div className="flex justify-between items-center">
                  <p className="font-semibold text-lg">{item.product?.name}</p>
                  <p className="font-bold">₹{item.amount}</p>
                </div>
                <div className="flex justify-between text-sm text-gray-500 mt-1">
                  <span>Qty: {item.quantity}</span>
                  {item.specs && <span>Specs: {item.specs}</span>}
                  <span>Rate: ₹{item.rate}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">Dealer Assigned</p>
              <p className="font-semibold text-navy">{order.dealer?.name || 'Pending'}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">Installer Assigned</p>
              <p className="font-semibold text-navy">{order.installer?.name || 'Pending'}</p>
            </div>
          </div>

          {/* NAYA: Installation Photos Section */}
          {order.installationPhotos && order.installationPhotos.length > 0 && (
            <div className="mt-6 bg-gray-50 p-6 rounded-xl border border-gray-100">
              <h3 className="font-bold text-navy mb-4">Installation Photos</h3>
              <div className="flex flex-wrap gap-4">
                {order.installationPhotos.map(photo => (
                  <img 
                    key={photo.id} 
                    src={photo.url} 
                    alt="Installation" 
                    className="w-32 h-32 object-cover rounded-lg border shadow-sm" 
                  />
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}