import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { CheckCircle, MapPin, Phone, FileText, Camera } from 'lucide-react';

export default function InstallerDashboard() {
  const { user } = useContext(AuthContext);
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

  const [uploadingId, setUploadingId] = useState(null);

  const uploadPhotos = async (orderId, files) => {
    if (!files.length) return;
    if (files.length > 5) return alert('Select up to 5 photos at a time.');
    const data = new FormData();
    Array.from(files).forEach(file => data.append('photos', file));
    setUploadingId(orderId);
    try {
      await api.post(`/orders/${orderId}/photos`, data);
      await fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || 'Photo upload failed');
    } finally {
      setUploadingId(null);
    }
  };

  const completeInstallation = async (orderId) => {
    if (window.confirm("Are you sure the installation is complete?")) {
      try {
        await api.patch(`/orders/${orderId}/status`, { status: 'INSTALLATION', note: 'Installation completed by Installer' });
        fetchJobs();
      } catch (error) {
        alert(error.response?.data?.message || "Failed to update status");
      }
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy mb-4">My Assigned Installations</h2>

      {loading ? (
        <div className="text-center text-gray-500 py-10">Loading...</div>
      ) : (
        <div className="grid gap-4 md:gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-4">
              
              <div className="flex justify-between items-start border-b pb-3 md:pb-4">
                <div>
                  <h3 className="font-bold text-brand text-lg md:text-xl">{job.orderNo}</h3>
                  <p className="text-xs md:text-sm text-gray-600 font-medium mt-1">Product: {job.items[0]?.product?.name}</p>
                </div>
                <span className={`px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold ${
                  job.status === 'INSTALLATION' ? 'bg-green-100 text-green-700' : 
                  job.status === 'DISPATCHED' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {job.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {/* Customer Details */}
                <div className="bg-gray-50 p-3 md:p-4 rounded-xl">
                  <p className="text-[10px] md:text-xs text-gray-500 uppercase font-bold mb-1 md:mb-2">Customer Details</p>
                  <p className="font-semibold text-navy text-sm md:text-base">{job.customer?.name}</p>
                  
                  <div className="flex gap-3 mt-2">
                    <a href={`tel:${job.customer?.phone}`} className="flex items-center gap-1 text-xs md:text-sm text-brand bg-brandLight px-2 py-1 rounded-md font-medium">
                      <Phone size={14} /> Call
                    </a>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((job.customer?.address || '') + ', ' + (job.customer?.city || ''))}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center gap-1 text-xs md:text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded-md font-medium"
                    >
                      <MapPin size={14} /> Map
                    </a>
                  </div>
                  <p className="text-xs md:text-sm text-gray-600 flex items-start gap-1 mt-2">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" /> 
                    {job.customer?.address || 'Address not provided'}, {job.customer?.city}
                  </p>
                </div>

                {/* Order Notes */}
                <div className="bg-blue-50 p-3 md:p-4 rounded-xl">
                   <p className="text-[10px] md:text-xs text-gray-500 uppercase font-bold mb-1 md:mb-2">Work Notes</p>
                   <p className="text-xs md:text-sm text-gray-700 flex gap-2">
                     <FileText size={16} className="shrink-0 text-blue-500" />
                     {job.notes || 'No special instructions.'}
                   </p>
                </div>
              </div>

              {job.installationPhotos?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {job.installationPhotos.map(photo => (
                    <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer">
                      <img src={photo.url} alt="Installation" className="w-20 h-20 object-cover rounded-lg border" />
                    </a>
                  ))}
                </div>
              )}

              <div className="flex flex-col md:flex-row md:justify-end gap-3 mt-2 border-t pt-3 md:pt-4">
                {['ORDER_PLACED', 'PRODUCTION'].includes(job.status) && (
                  <p className="text-sm text-gray-500 text-center md:self-center">Waiting for dispatch.</p>
                )}
                {['DISPATCHED', 'INSTALLATION'].includes(job.status) && (
                  <label className="w-full md:w-auto flex items-center justify-center gap-2 border border-brand text-brand px-6 py-3 md:py-2.5 rounded-xl font-bold cursor-pointer hover:bg-brandLight">
                    <Camera size={18} /> {uploadingId === job.id ? 'Uploading...' : 'Add Photos'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" disabled={uploadingId !== null}
                      onChange={(e) => { uploadPhotos(job.id, e.target.files); e.target.value = ''; }} />
                  </label>
                )}
                {job.status === 'DISPATCHED' && (
                  <button 
                    onClick={() => completeInstallation(job.id)} 
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-brand text-white px-6 py-3 md:py-2.5 rounded-xl font-bold hover:bg-brandDark transition shadow-md"
                  >
                    <CheckCircle size={18} /> Mark Installation Complete
                  </button>
                )}
                {job.status === 'INSTALLATION' && (
                  <div className="w-full md:w-auto text-center text-green-600 font-semibold flex items-center justify-center gap-2 bg-green-50 px-4 py-2 rounded-lg">
                    <CheckCircle size={18} /> Installation Done
                  </div>
                )}
              </div>
            </div>
          ))}
          {jobs.length === 0 && (
            <div className="text-center text-gray-500 bg-white p-8 rounded-2xl border border-gray-100">
              No installations assigned to you yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}