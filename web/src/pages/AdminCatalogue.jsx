import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Image as ImageIcon, Edit, Trash2, X } from 'lucide-react';

export default function AdminCatalogue() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  
  // Form States
  const [categoryForm, setCategoryForm] = useState({ name: '' });
  const [productForm, setProductForm] = useState({ 
    id: null, name: '', categoryId: '', description: '', material: '', image: null 
  });

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/catalogue/products'),
        api.get('/catalogue/categories')
      ]);
      setProducts(prodRes.data.data);
      setCategories(catRes.data.data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/catalogue/categories', categoryForm);
      setShowCategoryModal(false);
      setCategoryForm({ name: '' });
      fetchData();
    } catch (error) { alert("Error adding category"); }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', productForm.name);
    data.append('categoryId', productForm.categoryId);
    data.append('description', productForm.description);
    data.append('material', productForm.material);
    if (productForm.image) data.append('image', productForm.image);

    try {
      if (productForm.id) {
        await api.put(`/catalogue/products/${productForm.id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/catalogue/products', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowProductModal(false);
      setProductForm({ id: null, name: '', categoryId: '', description: '', material: '', image: null });
      fetchData();
    } catch (error) { alert("Error saving product"); }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await api.delete(`/catalogue/products/${id}`);
        fetchData();
      } catch (error) { alert("Error deleting product"); }
    }
  };

  const openEditModal = (product) => {
    setProductForm({
      id: product.id,
      name: product.name,
      categoryId: product.categoryId,
      description: product.description || '',
      material: product.material || '',
      image: null
    });
    setShowProductModal(true);
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-navy">Catalogue Management</h2>
        <div className="flex gap-4">
          <button onClick={() => setShowCategoryModal(true)} className="bg-gray-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-900 transition">
            <Plus size={18} /> Add Category
          </button>
          <button onClick={() => { setProductForm({ id: null, name: '', categoryId: '', description: '', material: '', image: null }); setShowProductModal(true); }} className="bg-brand text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-brandDark transition shadow-md shadow-brand/20">
            <Plus size={18} /> Add Product
          </button>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition relative group">
            
            {/* Image Section - Changed to object-contain for no crop */}
            <div className="h-48 bg-gray-50 flex items-center justify-center overflow-hidden p-2">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl.startsWith('http') ? product.imageUrl : `https://antia-backend-avga.onrender.com${product.imageUrl}`} 
                  alt={product.name} 
                  className="w-full h-full object-contain" 
                />
              ) : <ImageIcon size={48} className="text-gray-300" />}
            </div>
            
            {/* Edit/Delete Overlay */}
            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition">
              <button onClick={() => openEditModal(product)} className="bg-white p-2 rounded-full shadow text-brand hover:bg-brandLight">
                <Edit size={16} />
              </button>
              <button onClick={() => handleDeleteProduct(product.id)} className="bg-white p-2 rounded-full shadow text-red-600 hover:bg-red-50">
                <Trash2 size={16} />
              </button>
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

      {/* Add/Edit Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">{productForm.id ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowProductModal(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                <select required value={productForm.categoryId} onChange={(e) => setProductForm({...productForm, categoryId: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand">
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Product Name</label>
                <input type="text" required value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Material</label>
                <input type="text" value={productForm.material} onChange={(e) => setProductForm({...productForm, material: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Product Image (Max 150KB)</label>
                <input type="file" accept="image/*" onChange={(e) => setProductForm({...productForm, image: e.target.files[0]})} className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                <textarea value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand" rows="3"></textarea>
              </div>
              <button type="submit" className="w-full bg-brand text-white py-3 rounded-xl font-bold mt-4 hover:bg-brandDark transition">
                {productForm.id ? 'Update Product' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">Add New Category</h3>
              <button onClick={() => setShowCategoryModal(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleAddCategory}>
              <input type="text" value={categoryForm.name} onChange={(e) => setCategoryForm({ name: e.target.value })} placeholder="e.g. Aluminium Windows" required className="w-full p-3 border border-gray-200 rounded-xl mb-4 outline-none focus:ring-2 focus:ring-brand" />
              <button type="submit" className="w-full bg-brand text-white py-2 rounded-lg font-bold hover:bg-brandDark transition">Save Category</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}