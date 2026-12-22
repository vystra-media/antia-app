import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import api from '../api';
import { CheckCircle, XCircle, Eye, Phone } from 'lucide-react';

export default function AdminDealers() {
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDealer, setSelectedDealer] = useState(null);

  const fetchDealers = async () => {
    try {
      const res = await api.get('/users?role=DEALER');
      setDealers(res.data.data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDealers(); }, []);

  const updateKyc = async (userId, status, reason = '') => {
    try {
      await api.patch(`/users/${userId}/kyc`, { kycStatus: status, kycRejectionReason: reason });
      fetchDealers();
      setSelectedDealer(null);
    } catch (error) { alert('Failed to update KYC'); }
  };

  if (loading) return <Loader text="Loading dealers..." />;

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy">Dealer KYC Management</h2>

      <div className="grid gap-4">
        {dealers.map((dealer) => (
          <div key={dealer.id} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-bold text-navy text-lg">{dealer.name}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  dealer.dealerProfile?.kycStatus === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                  dealer.dealerProfile?.kycStatus === 'REJECTED' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {dealer.dealerProfile?.kycStatus || 'PENDING'}
                </span>
              </div>
              <p className="text-sm text-gray-600">Business: {dealer.dealerProfile?.businessName}</p>
              <p className="text-sm text-gray-600">Phone: {dealer.phone}</p>
              <p className="text-sm text-gray-600">Aadhaar: {dealer.dealerProfile?.aadhaarNumber || 'N/A'}</p>
              <p className="text-sm text-gray-600">PAN: {dealer.dealerProfile?.panNumber || 'N/A'}</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => setSelectedDealer(dealer)} className="text-brand bg-brandLight px-3 py-2 rounded-lg flex items-center gap-1 text-sm">
                <Eye size={16} /> View KYC
              </button>
              {dealer.dealerProfile?.kycStatus !== 'VERIFIED' && (
                <button onClick={() => updateKyc(dealer.id, 'VERIFIED')} className="text-green-600 bg-green-50 px-3 py-2 rounded-lg flex items-center gap-1 text-sm">
                  <CheckCircle size={16} /> Approve
                </button>
              )}
              {dealer.dealerProfile?.kycStatus !== 'REJECTED' && (
                <button onClick={() => { const reason = prompt('Rejection reason?'); if (reason) updateKyc(dealer.id, 'REJECTED', reason); }} className="text-red-600 bg-red-50 px-3 py-2 rounded-lg flex items-center gap-1 text-sm">
                  <XCircle size={16} /> Reject
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* KYC Detail Modal */}
      {selectedDealer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-navy mb-4">KYC Details: {selectedDealer.name}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <p><strong>Aadhaar:</strong> {selectedDealer.dealerProfile?.aadhaarNumber}</p>
              <p><strong>PAN:</strong> {selectedDealer.dealerProfile?.panNumber}</p>
              <p><strong>GST:</strong> {selectedDealer.dealerProfile?.gstNumber || 'N/A'}</p>
              <p><strong>Specialization:</strong> {selectedDealer.dealerProfile?.specialization}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {selectedDealer.dealerProfile?.aadhaarFrontUrl && <div><p className="text-xs font-bold">Aadhaar Front</p><img src={selectedDealer.dealerProfile.aadhaarFrontUrl} className="rounded-lg mt-1" /></div>}
              {selectedDealer.dealerProfile?.aadhaarBackUrl && <div><p className="text-xs font-bold">Aadhaar Back</p><img src={selectedDealer.dealerProfile.aadhaarBackUrl} className="rounded-lg mt-1" /></div>}
              {selectedDealer.dealerProfile?.panCardUrl && <div><p className="text-xs font-bold">PAN Card</p><img src={selectedDealer.dealerProfile.panCardUrl} className="rounded-lg mt-1" /></div>}
              {selectedDealer.dealerProfile?.shopPhotoUrl && <div><p className="text-xs font-bold">Shop Photo</p><img src={selectedDealer.dealerProfile.shopPhotoUrl} className="rounded-lg mt-1" /></div>}
            </div>
            <button onClick={() => setSelectedDealer(null)} className="mt-4 w-full bg-brand text-white py-2 rounded-lg">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}