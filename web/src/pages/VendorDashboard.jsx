import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { CheckCircle } from 'lucide-react';

export default function VendorDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/orders/my-orders');
      setJobs(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy">Assigned Jobs</h2>

      {loading ? (
        <div className="text-center text-gray-500">Loading...</div>
      ) : (
        <div className="grid gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition">
              <div>
                <Link to={`/vendor/orders/${job.id}`} className="font-bold text-navy text-lg hover:text-brandBlue hover:underline transition">
                  {job.orderNo}
                </Link>
                <p className="text-sm text-gray-600 mt-1">Customer: {job.customer?.name}</p>
                <div className="mt-3">
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
                    {job.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                {job.status === 'ORDER_PLACED' && <span className="text-sm text-gray-500 italic bg-gray-50 px-3 py-2 rounded-lg">Waiting for Admin to start production...</span>}
                {job.status === 'PRODUCTION' && <span className="text-sm text-brandBlue font-semibold bg-blue-50 px-3 py-2 rounded-lg">Production in progress.</span>}
                {job.status === 'DISPATCHED' && <span className="text-sm text-green-600 font-semibold bg-green-50 px-3 py-2 rounded-lg flex items-center gap-1"><CheckCircle size={16}/> Dispatched!</span>}
                {job.status === 'INSTALLATION' && <span className="text-sm text-gray-500 font-semibold bg-gray-100 px-3 py-2 rounded-lg">Completed</span>}
              </div>
            </div>
          ))}
          {jobs.length === 0 && <div className="text-center text-gray-500 bg-white p-8 rounded-xl shadow-sm">No assigned jobs.</div>}
        </div>
      )}
    </div>
  );
}