import { useState, useEffect } from 'react';
import api from '../api';
import { ShoppingBag } from 'lucide-react';

export default function CustomerHome() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-6">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold text-navy mb-2">Premium Doors, Windows & Railings</h2>
        <p className="text-gray-500">Upgrade your home with our top-quality interior solutions.</p>
      </div>

      {loading ? (
        <div className="text-center py-20">Loading products...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition flex flex-col">
              {/* Image section - object-contain to prevent crop */}
              <div className="h-48 bg-gray-50 flex items-center justify-center p-2 overflow-hidden">
                {product.imageUrl ? (
                  <img 
                    src={product.imageUrl.startsWith('http') ? product.imageUrl : `https://antia-backend-avga.onrender.com${product.imageUrl}`} 
                    alt={product.name} 
                    className="w-full h-full object-contain" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs font-bold text-brandOrange uppercase tracking-wider mb-1">{product.category?.name}</span>
                <h3 className="text-lg font-bold text-navy mb-2">{product.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{product.description || 'Premium quality product.'}</p>
                <button className="w-full py-2 bg-gray-50 text-brandBlue font-semibold rounded-lg hover:bg-brandBlue hover:text-white transition flex items-center justify-center gap-2">
                  <ShoppingBag size={18} /> Enquire Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}