import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, X, Gift, Calendar, Trash2, Edit } from 'lucide-react';

export default function AdminOffers() {
  const [offers, setOffers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '', description: '', discountPercent: '', startDate: '', endDate: '',
    audience: 'ALL', type: 'OFFER', productId: ''
  });

  const fetchData = async () => {
    try {
      const [offerRes, prodRes] = await Promise.all([
        api.get('/offers'),
        api.get('/catalogue/products')
      ]);
      setOffers(offerRes.data.data);
      setProducts(prodRes.data.data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/offers/${editingId}`, formData);
      } else {
        await api.post('/offers', formData);
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ title: '', description: '', discountPercent: '', startDate: '', endDate: '', audience: 'ALL', type: 'OFFER', productId: '' });
      fetchData();
    } catch (error) { alert("Failed to save offer"); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this offer?")) {
      await api.delete(`/offers/${id}`);
      fetchData();
    }
  };

  const openEdit = (offer) => {
    setFormData({
      title: offer.title, description: offer.description, discountPercent: offer.discountPercent,
      startDate: offer.startDate.split('T')[0], endDate: offer.endDate.split('T')[0],
      audience: offer.audience, type: offer.type, productId: offer.productId || ''
    });
    setEditingId(offer.id);
    setShowModal(true);
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-navy">Offers & Wishes</h2>
        <button onClick={() => { setEditingId(null); setShowModal(true); }} className="bg-brand text-white px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-brandDark transition shadow-md shadow-brand/20 font-semibold">
          <Plus size={18} /> Create Offer / Wish
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offers.map((offer) => (
          <div key={offer.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition relative group">
            <div className={`h-32 p-6 flex flex-col justify-center text-white relative overflow-hidden ${offer.type === 'WISH' ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-brand to-brandDark'}`}>
              <h3 className="text-2xl font-bold relative z-10">{offer.title}</h3>
              {offer.discountPercent > 0 && <p className="text-sm font-medium opacity-90">{offer.discountPercent}% OFF</p>}
            </div>
            
            {/* Edit/Delete Overlay */}
            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition">
              <button onClick={() => openEdit(offer)} className="bg-white p-2 rounded-full text-blue-600 shadow hover:bg-blue-50"><Edit size={16}/></button>
              <button onClick={() => handleDelete(offer.id)} className="bg-white p-2 rounded-full text-red-600 shadow hover:bg-red-50"><Trash2 size={16}/></button>
            </div>

            <div className="p-5">
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{offer.description}</p>
              <div className="flex justify-between text-xs text-gray-500 font-semibold border-t pt-3">
                <span className="flex items-center gap-1"><Calendar size={14}/> {new Date(offer.startDate).toLocaleDateString()}</span>
                <span>Audience: {offer.audience}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-navy">{editingId ? 'Edit Offer' : 'Create Offer'}</h3>
              <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Type</label>
                  <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl">
                    <option value="OFFER">Product Offer</option>
                    <option value="WISH">Festival Wish</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Audience</label>
                  <select value={formData.audience} onChange={(e) => setFormData({...formData, audience: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl">
                    <option value="ALL">All Users</option>
                    <option value="CUSTOMER">Only Customers</option>
                    <option value="VENDOR">Only Vendors</option>
                    <option value="NASHIK">Nashik Only</option>
                    <option value="PUNE">Pune Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl" placeholder="e.g. Diwali Dhamaka" />
              </div>

              {formData.type === 'OFFER' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Apply on Product (Optional)</label>
                  <select value={formData.productId} onChange={(e) => setFormData({...formData, productId: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl">
                    <option value="">All Products</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl" rows="2"></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Discount (%)</label>
                  <input type="number" value={formData.discountPercent} onChange={(e) => setFormData({...formData, discountPercent: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Start Date</label>
                  <input type="date" required value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">End Date</label>
                <input type="date" required value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} className="w-full p-3 bg-gray-50 border rounded-xl" />
              </div>

              <button type="submit" className="w-full bg-brand text-white py-3 rounded-xl font-bold mt-4 hover:bg-brandDark transition">
                {editingId ? 'Update Offer' : 'Publish & Notify'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}