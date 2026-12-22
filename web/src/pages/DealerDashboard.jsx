import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { CheckCircle } from 'lucide-react';

export default function DealerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchJobs = async () => {
    try {
      const res = await api.get('/orders/my-orders');
      setJobs(res.data.data);
    } catch (error) {
      console.error(error);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy mb-4">Assigned Jobs</h2>

      {loading ? (
        <div className="text-center text-gray-500 py-10">Loading...</div>
      ) : (
        <div className="grid gap-4 md:gap-6">
          {jobs.map((job) => (
            <div key={job.id} onClick={() => navigate(`/dealer/orders/${job.id}`)} className="cursor-pointer bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition">
              <div className="w-full md:w-auto">
                <Link to={`/dealer/orders/${job.id}`} className="font-bold text-navy text-lg hover:text-brand hover:underline transition block mb-1">
                  {job.orderNo}
                </Link>
                <p className="text-sm text-gray-600">Customer: {job.customer?.name}</p>
                <div className="mt-3">
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-[10px] md:text-xs font-bold">
                    {job.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 mt-2 md:mt-0">
                {job.status === 'ORDER_PLACED' && <span className="text-xs md:text-sm text-gray-500 italic bg-gray-50 px-3 py-2 rounded-lg flex-1 md:flex-none text-center">Waiting for Admin to start production...</span>}
                {job.status === 'PRODUCTION' && <span className="text-xs md:text-sm text-brand font-semibold bg-brandLight px-3 py-2 rounded-lg flex-1 md:flex-none text-center">Production in progress.</span>}
                {job.status === 'DISPATCHED' && <span className="text-xs md:text-sm text-green-600 font-semibold bg-green-50 px-3 py-2 rounded-lg flex items-center justify-center gap-1 flex-1 md:flex-none"><CheckCircle size={14}/> Dispatched!</span>}
                {job.status === 'INSTALLATION' && <span className="text-xs md:text-sm text-gray-500 font-semibold bg-gray-100 px-3 py-2 rounded-lg flex-1 md:flex-none text-center">Completed</span>}
              </div>
            </div>
          ))}
          {jobs.length === 0 && <div className="text-center text-gray-500 bg-white p-8 rounded-xl shadow-sm">No assigned jobs.</div>}
        </div>
      )}
    </div>
  );
}