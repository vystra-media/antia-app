import { useState, useEffect } from 'react';
import api from '../api';
import { Image as ImageIcon } from 'lucide-react';

export default function VendorCatalogue() {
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

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy">Product Catalogue</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
            <div className="h-44 md:h-48 bg-gray-50 flex items-center justify-center p-2 overflow-hidden">
              {product.imageUrl ? (
                <img src={product.imageUrl.startsWith('http') ? product.imageUrl : `https://antia-backend-avga.onrender.com${product.imageUrl}`} alt={product.name} className="w-full h-full object-contain" />
              ) : <ImageIcon size={40} className="text-gray-300" />}
            </div>
            <div className="p-4 border-t border-gray-50">
              <span className="text-[10px] md:text-xs font-bold text-brand uppercase tracking-wider">{product.category?.name}</span>
              <h3 className="text-base md:text-lg font-bold text-navy mt-1 mb-1">{product.name}</h3>
              <p className="text-xs md:text-sm text-gray-500 line-clamp-2">{product.description || 'No description'}</p>
              <div className="mt-3 pt-3 border-t border-gray-100 text-xs md:text-sm">
                <span className="text-gray-600">Material: <strong>{product.material || '-'}</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}