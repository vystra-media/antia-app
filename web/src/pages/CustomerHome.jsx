import { useState, useEffect, useContext } from 'react';
import api from '../api';
import { ShoppingBag, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import NotificationBell from '../components/NotificationBell';

export default function CustomerHome() {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Enquiry Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [enquiryForm, setEnquiryForm] = useState({ message: '', width: '', height: '', quantity: 1 });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get('/catalogue/products');
        setProducts(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/enquiries', {
        productId: selectedProduct.id,
        ...enquiryForm
      });
      alert('Enquiry sent successfully! Our team will contact you soon.');
      setShowModal(false);
      setEnquiryForm({ message: '', width: '', height: '', quantity: 1 });
    } catch (error) {
      alert('Failed to send enquiry. Please try again.');
    }
  };

  const openEnquiryModal = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-navy">Welcome back, {user?.name || 'Customer'}!</h2>
          <p className="text-gray-500 text-sm mt-1">Here are the latest products for you.</p>
        </div>
        <div className="flex items-center gap-4">
           <NotificationBell />
        </div>
      </div>

      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-navy mb-2">Premium Doors, Windows & Railings</h2>
        <p className="text-gray-500">Upgrade your home with our top-quality interior solutions.</p>
      </div>

      {loading ? (
        <div className="text-center py-20">Loading products...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition flex flex-col">
              <div className="h-48 bg-gray-50 flex items-center justify-center p-2 overflow-hidden">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs font-bold text-brand uppercase tracking-wider mb-1">{product.category?.name}</span>
                <h3 className="text-lg font-bold text-navy mb-2">{product.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{product.description || 'Premium quality product.'}</p>
                
                {/* Real Enquire Button */}
                <button 
                  onClick={() => openEnquiryModal(product)}
                  className="w-full py-2.5 bg-brandLight text-brand font-semibold rounded-xl hover:bg-brand hover:text-white transition-all duration-300 flex items-center justify-center gap-2 shadow-sm"
                >
                  <ShoppingBag size={18} /> Enquire Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enquiry Form Modal */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">Enquire: {selectedProduct.name}</h3>
              <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleEnquirySubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Width (ft)</label>
                  <input type="number" value={enquiryForm.width} onChange={(e) => setEnquiryForm({...enquiryForm, width: e.target.value})} className="w-full p-3 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Height (ft)</label>
                  <input type="number" value={enquiryForm.height} onChange={(e) => setEnquiryForm({...enquiryForm, height: e.target.value})} className="w-full p-3 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input type="number" min="1" required value={enquiryForm.quantity} onChange={(e) => setEnquiryForm({...enquiryForm, quantity: e.target.value})} className="w-full p-3 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Your Message (Optional)</label>
                <textarea value={enquiryForm.message} onChange={(e) => setEnquiryForm({...enquiryForm, message: e.target.value})} className="w-full p-3 border rounded-lg" rows="3" placeholder="Any specific requirements?"></textarea>
              </div>
              <button type="submit" className="w-full bg-brand text-white py-3 rounded-lg font-bold hover:bg-brandDark transition">Send Enquiry</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}