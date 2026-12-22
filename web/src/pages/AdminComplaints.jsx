import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import api from '../api';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComplaints(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/complaints/${id}/status`, { status, resolutionNote: 'Resolved by Admin' });
      fetchComplaints();
    } catch (error) {
      alert("Failed to update status");
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy">Complaints Management</h2>
      <div className="grid gap-4">
        {complaints.length === 0 && <p className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">No complaints. All good.</p>}
        {complaints.map((c) => (
          <div key={c.id} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="min-w-0 break-words">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-bold text-gray-500 uppercase">{c.complaintNo}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${c.status === 'OPEN' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{c.status}</span>
              </div>
              <h3 className="text-lg font-bold text-navy">{c.subject}</h3>
              <p className="text-sm text-gray-600">{c.description}</p>
            </div>
            
            {c.status === 'OPEN' && (
              <button onClick={() => updateStatus(c.id, 'RESOLVED')} className="w-full md:w-auto shrink-0 bg-green-500 text-white px-4 py-3 md:py-2 rounded-lg text-sm font-bold hover:bg-green-600 transition">
                Mark Resolved
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}