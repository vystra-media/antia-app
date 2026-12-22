import Loader from '../components/Loader';
import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { ShoppingBag, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function CustomerHome() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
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
      const res = await api.post('/enquiries', {
        productId: selectedProduct.id, ...enquiryForm,
        message: enquiryForm.message.trim() || `I am interested in ${selectedProduct.name}.`
      });
      setShowModal(false);
      setEnquiryForm({ message: '', width: '', height: '', quantity: 1 });
      navigate(`/customer/enquiries?open=${res.data.data.id}`);
    } catch (error) {
      alert('Failed to send enquiry.');
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="text-center mb-6 md:mb-10 mt-2">
        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-2">Premium Doors & Windows</h2>
        <p className="text-gray-500 text-sm md:text-base px-4">Upgrade your home with our top-quality interior solutions.</p>
      </div>

      {loading ? (
        <Loader text="Loading products..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition flex flex-col">
              <div className="h-48 bg-gray-50 flex items-center justify-center p-4 overflow-hidden">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                ) : (
                  <div className="text-gray-400">No Image</div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-[10px] md:text-xs font-bold text-brand uppercase tracking-wider mb-1">{product.category?.name}</span>
                <h3 className="text-base md:text-lg font-bold text-navy mb-2">{product.name}</h3>
                <p className="text-xs md:text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{product.description || 'Premium quality product.'}</p>
                <button onClick={() => { setSelectedProduct(product); setShowModal(true); }} className="w-full py-2 md:py-2.5 bg-brandLight text-brand font-semibold rounded-xl hover:bg-brand hover:text-white transition-all duration-300 flex items-center justify-center gap-2 text-sm md:text-base">
                  <ShoppingBag size={16} className="md:w-[18px] md:h-[18px]" /> Enquire Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg md:text-xl font-bold text-navy">Enquire: {selectedProduct.name}</h3>
              <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleEnquirySubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs md:text-sm font-medium mb-1">Width (ft)</label>
                  <input type="number" value={enquiryForm.width} onChange={(e) => setEnquiryForm({...enquiryForm, width: e.target.value})} className="w-full p-2 md:p-3 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs md:text-sm font-medium mb-1">Height (ft)</label>
                  <input type="number" value={enquiryForm.height} onChange={(e) => setEnquiryForm({...enquiryForm, height: e.target.value})} className="w-full p-2 md:p-3 border rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs md:text-sm font-medium mb-1">Quantity</label>
                <input type="number" min="1" required value={enquiryForm.quantity} onChange={(e) => setEnquiryForm({...enquiryForm, quantity: e.target.value})} className="w-full p-2 md:p-3 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs md:text-sm font-medium mb-1">Message</label>
                <textarea value={enquiryForm.message} onChange={(e) => setEnquiryForm({...enquiryForm, message: e.target.value})} className="w-full p-2 md:p-3 border rounded-lg text-sm" rows="3"></textarea>
              </div>
              <button type="submit" className="w-full bg-brand text-white py-2.5 md:py-3 rounded-lg font-bold hover:bg-brandDark transition text-sm md:text-base">Send Enquiry</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}