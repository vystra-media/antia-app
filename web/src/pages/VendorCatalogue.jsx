import { useState, useEffect } from 'react';
import api from '../api';
import { Image as ImageIcon, LogOut } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function VendorCatalogue() {
  const { logout } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get('/catalogue/products');
        setProducts(res.data.data);
      } catch (err) {
        if (err.response?.status === 403) {
          setError('Session expired. Please logout and login again.');
        } else {
          setError('Failed to load products.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-red-50 rounded-2xl">
        <p className="text-red-600 font-bold text-lg mb-4">{error}</p>
        <button onClick={logout} className="bg-brand text-white px-6 py-2 rounded-lg flex items-center gap-2 shadow-md">
          <LogOut size={18} /> Logout & Re-login
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy">Product Catalogue</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
            
            <div className="h-48 bg-gray-50 flex items-center justify-center p-2 overflow-hidden">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-contain" 
                />
              ) : <ImageIcon size={48} className="text-gray-300" />}
            </div>

            <div className="p-5 border-t border-gray-50">
              <span className="text-xs font-bold text-brand uppercase tracking-wider">{product.category?.name}</span>
              <h3 className="text-lg font-bold text-navy mt-1 mb-2">{product.name}</h3>
              <p className="text-sm text-gray-500 line-clamp-2">{product.description || 'No description'}</p>
              <div className="mt-4 pt-4 border-t border-gray-100 text-sm">
                <span className="text-gray-600">Material: <strong>{product.material || '-'}</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}