import PasswordInput from '../components/PasswordInput';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { Store, Phone, Lock, User, MapPin, ArrowRight, Upload, IdCard } from 'lucide-react';
import Logo from '../assets/logo.png';

export default function DealerRegister() {
  const [formData, setFormData] = useState({
    name: '', phone: '', password: '', city: '',
    businessName: '', ownerName: '', specialization: '', workshopAddress: '',
    gstNumber: '', panNumber: '', aadhaarNumber: '',
    aadhaarFrontUrl: '', aadhaarBackUrl: '', panCardUrl: '', gstCertificateUrl: '', shopPhotoUrl: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const uploadToCloudinary = async (file) => {
    const cloudName = 'egtflvyq';
    const uploadPreset = 'antia_unsigned'; // Cloudinary mein unsigned preset banega
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', uploadPreset);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
    const data = await res.json();
    if (!data.secure_url) throw new Error(data.error?.message || 'Upload failed');
    return data.secure_url;
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadToCloudinary(file);
      setFormData(prev => ({ ...prev, [field]: url }));
    } catch (err) {
      alert(`File upload failed: ${err.message}`);
    } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/register', { ...formData, role: 'DEALER' });
      alert('Dealer registration successful! Your KYC is pending Admin approval.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-xl overflow-hidden shadow-sm mb-2 border border-gray-100 mx-auto">
             <img src={Logo} alt="Logo" className="w-full h-full object-contain p-1" />
          </div>
          <h1 className="text-xl font-bold text-brand mb-1">Dealer Registration</h1>
          <p className="text-gray-500 text-xs">Complete your KYC to become a verified dealer</p>
        </div>

        {error && <div className="bg-red-50 text-red-500 p-2 rounded-lg mb-4 text-xs text-center border border-red-100">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Details */}
          <h3 className="text-sm font-bold text-navy border-b pb-1">Basic Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Full Name" className="p-2.5 border rounded-lg text-sm" />
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} required placeholder="Phone Number" className="p-2.5 border rounded-lg text-sm" />
            <PasswordInput  name="password" value={formData.password} onChange={handleChange} required placeholder="Password" className="p-2.5 border rounded-lg text-sm" />
            <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="City" className="p-2.5 border rounded-lg text-sm" />
          </div>

          {/* Business Details */}
          <h3 className="text-sm font-bold text-navy border-b pb-1 pt-2">Business Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" name="businessName" value={formData.businessName} onChange={handleChange} required placeholder="Business Name" className="p-2.5 border rounded-lg text-sm" />
            <input type="text" name="ownerName" value={formData.ownerName} onChange={handleChange} placeholder="Owner Name" className="p-2.5 border rounded-lg text-sm" />
            <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} placeholder="Specialization (FRP, Steel...)" className="p-2.5 border rounded-lg text-sm" />
            <input type="text" name="workshopAddress" value={formData.workshopAddress} onChange={handleChange} placeholder="Workshop Address" className="p-2.5 border rounded-lg text-sm" />
          </div>

          {/* KYC Details */}
          <h3 className="text-sm font-bold text-navy border-b pb-1 pt-2">KYC Documents (Required)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" name="aadhaarNumber" value={formData.aadhaarNumber} onChange={handleChange} required placeholder="Aadhaar Number" className="p-2.5 border rounded-lg text-sm" />
            <input type="text" name="panNumber" value={formData.panNumber} onChange={handleChange} required placeholder="PAN Number" className="p-2.5 border rounded-lg text-sm" />
            <input type="text" name="gstNumber" value={formData.gstNumber} onChange={handleChange} placeholder="GST Number (Optional)" className="p-2.5 border rounded-lg text-sm" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold">Aadhaar Front</label>
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'aadhaarFrontUrl')} className="w-full p-1.5 border rounded-lg text-xs" />
              {formData.aadhaarFrontUrl && <img src={formData.aadhaarFrontUrl} className="mt-1 h-16 rounded" />}
            </div>
            <div>
              <label className="text-xs font-bold">Aadhaar Back</label>
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'aadhaarBackUrl')} className="w-full p-1.5 border rounded-lg text-xs" />
              {formData.aadhaarBackUrl && <img src={formData.aadhaarBackUrl} className="mt-1 h-16 rounded" />}
            </div>
            <div>
              <label className="text-xs font-bold">PAN Card</label>
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'panCardUrl')} className="w-full p-1.5 border rounded-lg text-xs" />
              {formData.panCardUrl && <img src={formData.panCardUrl} className="mt-1 h-16 rounded" />}
            </div>
            <div>
              <label className="text-xs font-bold">Shop Photo</label>
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'shopPhotoUrl')} className="w-full p-1.5 border rounded-lg text-xs" />
              {formData.shopPhotoUrl && <img src={formData.shopPhotoUrl} className="mt-1 h-16 rounded" />}
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-brand text-white py-3 rounded-lg font-bold hover:bg-brandDark transition disabled:opacity-70">
            {loading ? 'Uploading...' : 'Submit for KYC Verification'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-600 mt-4">
          Already have an account? <Link to="/login" className="text-brand font-bold hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
}