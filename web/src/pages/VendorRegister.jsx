import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { Store, Phone, Lock, User, MapPin, ArrowRight, Briefcase } from 'lucide-react';
import Logo from '../assets/logo.png';

export default function VendorRegister() {
  const [formData, setFormData] = useState({
    name: '', phone: '', password: '', businessName: '', specialization: '', city: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/register', { ...formData, role: 'VENDOR' });
      alert('Vendor account created! Please login.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden">
      
      {/* Background Decorative Shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-brandDark rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-blob animation-delay-2000"></div>

      {/* Card Container */}
      <div className="bg-white p-6 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] w-full max-w-md z-10 border border-gray-100">
        
        {/* Logo & Heading */}
        <div className="text-center mb-4 flex flex-col items-center">
          <div className="w-14 h-14 rounded-xl overflow-hidden shadow-sm mb-2 border border-gray-100">
             <img src={Logo} alt="Antia Logo" className="w-full h-full object-contain p-1" />
          </div>
          <h1 className="text-xl font-bold text-brand mb-1">Vendor Registration</h1>
          <p className="text-gray-500 text-xs">Partner with Antia Interior Studios</p>
        </div>

        {error && <div className="bg-red-50 text-red-500 p-2 rounded-lg mb-3 text-xs text-center font-medium border border-red-100">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Contact Person</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-brand" />
                </div>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange} 
                  required 
                  className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm" 
                  placeholder="Name" 
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Phone</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-4 w-4 text-brand" />
                </div>
                <input 
                  type="text" 
                  name="phone" 
                  value={formData.phone} 
                  onChange={handleChange} 
                  required 
                  className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm" 
                  placeholder="9999999999" 
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 text-brand" />
              </div>
              <input 
                type="password" 
                name="password" 
                value={formData.password} 
                onChange={handleChange} 
                required 
                className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm" 
                placeholder="••••••••" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Business/Workshop Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Store className="h-4 w-4 text-brand" />
              </div>
              <input 
                type="text" 
                name="businessName" 
                value={formData.businessName} 
                onChange={handleChange} 
                required 
                className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm" 
                placeholder="e.g. Atharv Fabrics" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Specialization</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Briefcase className="h-4 w-4 text-brand" />
              </div>
              <input 
                type="text" 
                name="specialization" 
                value={formData.specialization} 
                onChange={handleChange} 
                className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm" 
                placeholder="e.g. FRP Doors, Aluminium" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">City</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-4 w-4 text-brand" />
              </div>
              <input 
                type="text" 
                name="city" 
                value={formData.city} 
                onChange={handleChange} 
                className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm" 
                placeholder="Nashik" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full flex justify-center py-2.5 px-4 rounded-lg shadow-md shadow-brand/20 text-sm font-bold text-white bg-brand hover:bg-brandDark focus:outline-none transition-all items-center gap-2 group mt-2 disabled:opacity-70"
          >
            {loading ? 'Creating...' : 'Register as Vendor'}
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-4 text-center text-xs">
          <p className="text-gray-600">
            Already have an account? <Link to="/login" className="text-brand font-bold hover:underline">Login here</Link>
          </p>
          <p className="text-gray-600 mt-1">
            Want to buy? <Link to="/register" className="text-brand font-bold hover:underline">Register as Customer</Link>
          </p>
        </div>
      </div>
    </div>
  );
}