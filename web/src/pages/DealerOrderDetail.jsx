import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import OrderTracker from '../components/OrderTracker';
import { ArrowLeft, Phone, MapPin } from 'lucide-react';

export default function DealerOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        setOrder(res.data.data.find(o => o.id === id));
      } catch (error) { console.error(error); }
      finally { setLoading(false); }
    };
    fetchOrder();
  }, [id]);

  if (loading) return <div className="p-10 text-center text-gray-500">Loading...</div>;
  if (!order) return <div className="p-10 text-center text-red-600">Order not found.</div>;

  const address = [order.customer?.address, order.customer?.city].filter(Boolean).join(', ');
  const card = 'bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6';

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
      <Link to="/dealer" className="inline-flex items-center gap-2 py-2 text-brand font-semibold"><ArrowLeft size={18} /> My Jobs</Link>

      <section className={card}>
        <h1 className="text-xl md:text-2xl font-bold text-navy">{order.orderNo}</h1>
        <p className="text-gray-700 mt-2 font-semibold">{order.customer?.name}</p>
        {address && <p className="text-sm text-gray-500">{address}</p>}
        <div className="flex gap-3 mt-3">
          {order.customer?.phone && <a href={`tel:${order.customer.phone}`} className="flex items-center gap-2 bg-brandLight text-brand px-4 py-2 rounded-lg font-semibold"><Phone size={16} /> Call</a>}
          {address && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-gray-100 text-navy px-4 py-2 rounded-lg font-semibold"><MapPin size={16} /> Map</a>}
        </div>
      </section>

      <section className={card}>
        {order.status === 'CANCELLED'
          ? <p className="bg-red-50 text-red-700 font-bold p-4 rounded-xl">This order has been cancelled.</p>
          : <OrderTracker order={order} />}
      </section>

      <section className={card}>
        <h2 className="font-bold text-navy mb-2">Order Items</h2>
        {order.items?.map((item) => (
          <div key={item.id} className="flex justify-between gap-3 py-3 border-b border-gray-100 last:border-0">
            <p className="font-semibold text-navy">{item.product?.name}</p>
            <p className="text-gray-500">Qty: {item.quantity}</p>
          </div>
        ))}
        <p className="text-sm text-gray-500 mt-3">Installer: <b className="text-navy">{order.installer?.name || 'Not assigned yet'}</b></p>
      </section>
    </div>
  );
}
