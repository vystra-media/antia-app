import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, X } from 'lucide-react';

export default function CustomerComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ subject: '', description: '', category: 'PRODUCT_QUALITY', priority: 'MEDIUM' });

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints/my-complaints');
      setComplaints(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/complaints', formData);
      setShowModal(false);
      setFormData({ subject: '', description: '', category: 'PRODUCT_QUALITY', priority: 'MEDIUM' });
      fetchComplaints();
    } catch (error) {
      alert("Failed to submit complaint");
    }
  };

  if (loading) return <Loader text="Loading complaints..." />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-navy">My Complaints</h2>
        <button onClick={() => setShowModal(true)} className="shrink-0 whitespace-nowrap bg-brand text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-brandDark transition">
          <Plus size={18} /> Raise Complaint
        </button>
      </div>

      <div className="grid gap-4">
        {complaints.map((c) => (
          <div key={c.id} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 break-words">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 uppercase">{c.complaintNo}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${c.status === 'OPEN' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{c.status}</span>
              </div>
              <span className="text-sm text-gray-500">{new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <h3 className="text-lg font-bold text-navy mb-1">{c.subject}</h3>
            <p className="text-gray-600 text-sm">{c.description}</p>
          </div>
        ))}
        {complaints.length === 0 && <div className="text-center text-gray-500 py-10 bg-white rounded-xl shadow-sm">No complaints raised.</div>}
      </div>

      {/* Add Complaint Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-5 md:p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">Raise a Complaint</h3>
              <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <input type="text" required value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full p-3 border rounded-lg bg-white">
                  <option value="PRODUCT_QUALITY">Product Quality</option>
                  <option value="DELAY">Delay</option>
                  <option value="INSTALLATION_ISSUE">Installation Issue</option>
                  <option value="PAYMENT">Payment</option>
                  <option value="BEHAVIOUR">Behaviour</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand outline-none" rows="4"></textarea>
              </div>
              <button type="submit" className="w-full bg-brand text-white py-3 rounded-lg font-bold hover:bg-brandDark transition">Submit Complaint</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}