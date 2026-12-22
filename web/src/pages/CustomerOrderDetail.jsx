import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import CustomerFeedback from './CustomerFeedback';
import WarrantyCertificate from '../components/WarrantyCertificate';
import { ArrowLeft, Check, Clock, Package, Truck, Wrench, Phone, MessageSquare, Star, Award } from 'lucide-react';

const STAGES = [
  { key: 'ORDER_PLACED', label: 'Order Placed', icon: Clock, hint: 'We have received your order.' },
  { key: 'PRODUCTION', label: 'Production', icon: Package, hint: 'Your product is being made.' },
  { key: 'DISPATCHED', label: 'Dispatched', icon: Truck, hint: 'Your order is on the way.' },
  { key: 'INSTALLATION', label: 'Installation', icon: Wrench, hint: 'Installation stage reached.' },
];

const PAYMENT_STYLES = {
  PAID: 'bg-green-100 text-green-700',
  PARTIAL: 'bg-amber-100 text-amber-700',
  UNPAID: 'bg-red-100 text-red-700',
};

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const shortDate = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function Person({ title, person }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs uppercase font-bold text-gray-500">{title}</p>
        <p className="font-semibold text-navy truncate">{person?.name || 'Not assigned yet'}</p>
      </div>
      {person?.phone && (
        <a href={`tel:${person.phone}`} aria-label={`Call ${person.name}`} className="shrink-0 w-11 h-11 rounded-full bg-brandLight text-brand flex items-center justify-center">
          <Phone size={18} />
        </a>
      )}
    </div>
  );
}

export default function CustomerOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        setOrder(res.data.data.find(o => o.id === id));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, reload]);

  if (loading) return <div className="p-10 text-center text-gray-500">Loading...</div>;
  if (!order) return <div className="p-10 text-center text-red-600">Order not found.</div>;

  const cancelled = order.status === 'CANCELLED';
  const current = STAGES.findIndex(s => s.key === order.status);
  const stageDate = (key) => {
    const entry = order.statusHistory?.filter(h => h.toStatus === key).pop();
    return entry ? shortDate(entry.createdAt) : null;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
      <Link to="/customer/orders" className="inline-flex items-center gap-2 py-2 text-brand font-semibold">
        <ArrowLeft size={18} /> My Orders
      </Link>

      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-navy">{order.orderNo}</h1>
          <p className="text-sm text-gray-500">Ordered on {shortDate(order.createdAt)}</p>
          {order.expectedDeliveryDate && (
            <p className="text-sm text-gray-700 mt-1">Expected delivery: <b>{shortDate(order.expectedDeliveryDate)}</b></p>
          )}
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-navy">{money(order.totalAmount)}</p>
          <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold ${PAYMENT_STYLES[order.paymentStatus] || PAYMENT_STYLES.UNPAID}`}>
            {order.paymentStatus}
          </span>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
        {cancelled ? (
          <p className="bg-red-50 text-red-700 font-bold p-4 rounded-xl">This order has been cancelled.</p>
        ) : (
          <>
            <h2 className="font-bold text-navy">Track Order</h2>
            {current >= 0 && <p className="text-sm text-gray-600 mb-5 md:mb-8">{STAGES[current].hint}</p>}
            {/* Mobile: upar se neeche. Desktop: left se right. */}
            <ol className="flex flex-col md:flex-row">
              {STAGES.map((stage, index) => {
                const reached = index <= current;
                const isCurrent = index === current;
                const Icon = index < current ? Check : stage.icon;
                const last = index === STAGES.length - 1;
                return (
                  <li key={stage.key} aria-current={isCurrent ? 'step' : undefined} className="relative flex md:flex-1 md:flex-col md:items-center gap-4 md:gap-2 pb-7 last:pb-0 md:pb-0">
                    {!last && (
                      <span className={`absolute left-[21px] top-11 bottom-0 w-0.5 md:left-1/2 md:top-[21px] md:bottom-auto md:w-full md:h-0.5 ${index < current ? 'bg-brand' : 'bg-gray-200'}`} />
                    )}
                    <span className={`relative z-10 shrink-0 w-11 h-11 rounded-full flex items-center justify-center border-2 ${reached ? 'bg-brand border-brand text-white' : 'bg-white border-gray-300 text-gray-400'} ${isCurrent ? 'ring-4 ring-brand/20' : ''}`}>
                      <Icon size={20} />
                    </span>
                    <span className="md:text-center">
                      <span className={`block text-sm font-bold ${isCurrent ? 'text-brand' : reached ? 'text-navy' : 'text-gray-400'}`}>{stage.label}</span>
                      <span className="block text-xs text-gray-500">{reached ? stageDate(stage.key) : 'Pending'}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>

      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
        <h2 className="font-bold text-navy mb-2">Order Details</h2>
        {order.items?.map((item) => (
          <div key={item.id} className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0">
            <div className="shrink-0 w-14 h-14 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center text-gray-400">
              {item.product?.imageUrl
                ? <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                : <Package size={22} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-navy">{item.product?.name}</p>
              <p className="text-sm text-gray-500">{item.quantity} × {money(item.rate)}</p>
              {item.specs && <p className="text-sm text-gray-500 break-words">{item.specs}</p>}
            </div>
            <p className="font-bold text-navy">{money(item.amount)}</p>
          </div>
        ))}
      </section>

      <div className="grid sm:grid-cols-2 gap-4">
        <Person title="Dealer" person={order.dealer} />
        <Person title="Installer" person={order.installer} />
      </div>

      {order.installationPhotos?.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
          <h2 className="font-bold text-navy mb-3">Installation Photos</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {order.installationPhotos.map(photo => (
              <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer">
                <img src={photo.url} alt="Installation" className="w-full aspect-square object-cover rounded-xl border border-gray-100" />
              </a>
            ))}
          </div>
        </section>
      )}

      {order.installationCompleted && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6 space-y-3">
          {order.certificate && (
            <button onClick={() => setShowCertificate(true)} className="w-full flex items-center justify-center gap-2 bg-brand text-white py-3 rounded-xl font-bold">
              <Award size={18} /> View Warranty Certificate
            </button>
          )}
          {order.feedback ? (
            <p className="text-center text-gray-700">You rated this order <b>{order.feedback.overallRating}/5</b>. Thank you!</p>
          ) : (
            <button onClick={() => setShowFeedback(true)} className="w-full flex items-center justify-center gap-2 border border-brand text-brand py-3 rounded-xl font-bold">
              <Star size={18} /> Send Review, Photos or Video
            </button>
          )}
        </section>
      )}

      {showFeedback && <CustomerFeedback orderId={order.id} onClose={(sent) => { setShowFeedback(false); if (sent) setReload(r => r + 1); }} />}
      {showCertificate && <WarrantyCertificate order={order} onClose={() => setShowCertificate(false)} />}

      <Link to="/customer/complaints" className="flex items-center justify-center gap-2 w-full md:w-auto md:inline-flex px-6 py-3 rounded-xl border border-brand text-brand font-bold hover:bg-brandLight">
        <MessageSquare size={18} /> Need help with this order?
      </Link>
    </div>
  );
}
