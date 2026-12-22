import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { ArrowLeft, CheckCircle, Clock, Package, Truck } from 'lucide-react';

export default function DealerOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        const foundOrder = res.data.data.find(o => o.id === id);
        setOrder(foundOrder);
      } catch (error) { console.error(error); } 
      finally { setLoading(false); }
    };
    fetchOrder();
  }, [id]);

  if (loading) return <div className="p-20 text-center">Loading...</div>;
  if (!order) return <div className="p-20 text-center text-red-500">Order not found.</div>;

  const stages = ['ORDER_PLACED', 'PRODUCTION', 'DISPATCHED', 'INSTALLATION'];
  const currentStageIndex = stages.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <Link to="/dealer" className="text-brand font-semibold flex items-center gap-2 hover:underline">
        <ArrowLeft size={20} /> Back to Jobs
      </Link>

      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-navy">{order.orderNo}</h2>
            <p className="text-gray-500 text-sm">Customer: {order.customer?.name}</p>
          </div>
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
            {order.status.replace('_', ' ')}
          </span>
        </div>

        <div className="relative flex justify-between items-center mb-12 mt-8">
          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 z-0"></div>
          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-brand z-0 transition-all duration-500" style={{ width: `${(currentStageIndex / (stages.length - 1)) * 100}%` }}></div>
          {stages.map((stage, index) => {
            const isCompleted = index <= currentStageIndex;
            const isCurrent = index === currentStageIndex;
            return (
              <div key={stage} className="relative z-10 flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 ${isCompleted ? 'bg-brand border-brand text-white' : 'bg-white border-gray-300 text-gray-300'}`}>
                  {index === 0 && <Clock size={18} />}
                  {index === 1 && <Package size={18} />}
                  {index === 2 && <Truck size={18} />}
                  {index === 3 && <CheckCircle size={18} />}
                </div>
                <span className={`mt-2 text-[10px] md:text-xs font-bold absolute top-12 w-24 md:w-32 text-center ${isCurrent ? 'text-brand' : isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                  {stage.replace('_', ' ')}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-16 bg-gray-50 p-6 rounded-xl border border-gray-100">
          <h3 className="font-bold text-navy mb-4">Order Items</h3>
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between py-3 border-b last:border-0">
              <div>
                <p className="font-semibold">{item.product?.name}</p>
                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}