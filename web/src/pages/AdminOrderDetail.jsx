import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import WarrantyCertificate from '../components/WarrantyCertificate';
import { ArrowLeft, CheckCircle, Clock, Package, Truck, Trash2 } from 'lucide-react';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        setOrder(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const [dealers, setDealers] = useState([]);
  const [installers, setInstallers] = useState([]);

  useEffect(() => {
    api.get('/users?role=DEALER').then(res => setDealers(res.data.data.filter(d => d.isActive && !['PENDING', 'REJECTED'].includes(d.dealerProfile?.kycStatus)))).catch(console.error);
    api.get('/users?role=INSTALLER').then(res => setInstallers(res.data.data.filter(u => u.isActive))).catch(console.error);
  }, []);

  const assign = async (field, value) => {
    try {
      await api.patch(`/orders/${id}/assign`, { [field]: value || null });
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to assign');
    }
  };

  const [months, setMonths] = useState('');
  const [terms, setTerms] = useState('');
  const [showCertificate, setShowCertificate] = useState(false);

  const issueCertificate = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/orders/${id}/certificate`, { months: Number(months), terms });
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to issue certificate');
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to permanently delete this order?")) {
      try {
        await api.delete(`/orders/${id}`);
        alert('Order deleted successfully');
        navigate('/admin/orders');
      } catch (error) {
        alert("Failed to delete order");
      }
    }
  };

  if (loading) return <div className="p-20 text-center">Loading...</div>;
  if (!order) return <div className="p-20 text-center text-red-500">Order not found.</div>;

  const stages = ['ORDER_PLACED', 'PRODUCTION', 'DISPATCHED', 'INSTALLATION'];
  const currentStageIndex = stages.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex justify-between items-center">
        <Link to="/admin/orders" className="text-brand font-semibold flex items-center gap-2 hover:underline">
          <ArrowLeft size={20} /> Back to Orders
        </Link>
        <button onClick={handleDelete} className="text-red-600 bg-red-50 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:bg-red-100 transition">
          <Trash2 size={18} /> Delete Order
        </button>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-2xl font-bold text-navy">{order.orderNo}</h2>
            <p className="text-gray-500">Customer: {order.customer?.name} ({order.customer?.phone})</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-brand">₹ {order.totalAmount.toLocaleString('en-IN')}</p>
            <p className={`text-sm font-bold ${order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-red-500'}`}>{order.paymentStatus}</p>
          </div>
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
                <span className={`mt-2 text-xs font-bold absolute top-12 w-32 text-center ${isCurrent ? 'text-brand' : isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                  {stage.replace('_', ' ')}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[['Dealer', 'dealerId', dealers], ['Installer', 'installerId', installers]].map(([label, field, list]) => (
            <label key={field} className="block bg-gray-50 border border-gray-100 p-4 rounded-xl">
              <span className="block text-xs text-gray-500 uppercase font-bold mb-2">Assign {label}</span>
              <select value={order[field] || ''} onChange={(e) => assign(field, e.target.value)} className="w-full p-3 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-brand">
                <option value="">Not assigned</option>
                {list.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </label>
          ))}
        </div>

        {order.installationPhotos?.length > 0 && (
          <div className="mt-6">
            <h3 className="font-bold text-navy mb-3">Installation Photos</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {order.installationPhotos.map(photo => (
                <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer">
                  <img src={photo.url} alt="Installation" className="w-full aspect-square object-cover rounded-xl border" />
                </a>
              ))}
            </div>
          </div>
        )}

        {order.installationCompleted && (
          <form onSubmit={issueCertificate} className="mt-6 p-4 md:p-6 rounded-xl border border-brand/30 bg-brandLight space-y-3">
            <h3 className="font-bold text-navy">Temporary Warranty Certificate</h3>
            {order.certificate && (
              <button type="button" onClick={() => setShowCertificate(true)} className="bg-white border border-brand text-brand px-4 py-2 rounded-lg font-bold">
                View issued certificate ({order.certificate.months} months)
              </button>
            )}
            <input type="number" min="1" max="240" required value={months} onChange={(e) => setMonths(e.target.value)} placeholder="Warranty period (months)" className="w-full p-3 bg-white border rounded-lg" />
            <textarea value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Terms and conditions (optional)" rows="3" className="w-full p-3 bg-white border rounded-lg" />
            <button type="submit" className="bg-brand text-white px-5 py-3 rounded-lg font-bold">{order.certificate ? 'Issue again' : 'Issue certificate to customer'}</button>
          </form>
        )}
        {showCertificate && <WarrantyCertificate order={order} onClose={() => setShowCertificate(false)} />}

        <div className="mt-6 bg-gray-50 p-6 rounded-xl border border-gray-100">
          <h3 className="font-bold text-navy mb-4">Order Items</h3>
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between py-3 border-b last:border-0">
              <div>
                <p className="font-semibold">{item.product?.name}</p>
                <p className="text-sm text-gray-500">Qty: {item.quantity} x ₹{item.rate}</p>
              </div>
              <p className="font-bold">₹{item.amount}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}