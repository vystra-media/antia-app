import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import EnquiryChat from '../components/EnquiryChat';
import { Phone, Trash2, MessageSquare } from 'lucide-react';

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  // Khuli hui chat URL mein rehti hai, taaki notification se seedha khul sake
  const [params, setParams] = useSearchParams();
  const openId = params.get('open');
  const selectedEnquiry = enquiries.find(e => e.id === openId);
  const openChat = (id) => setParams({ open: id });
  const closeChat = () => setParams({});

  const fetchEnquiries = async () => {
    try {
      const res = await api.get('/enquiries');
      setEnquiries(res.data.data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchEnquiries();
    // Naye message har 5 second mein check karo
    const timer = setInterval(fetchEnquiries, 5000);
    return () => clearInterval(timer);
  }, [openId]);

  const handleDelete = async (id, e) => {
    e.stopPropagation(); // Card click ko rokne ke liye
    if (window.confirm("Delete this enquiry?")) {
      await api.delete(`/enquiries/${id}`);
      fetchEnquiries();
    }
  };

  const sendMessage = async (replyMessage) => {
    await api.post(`/enquiries/${selectedEnquiry.id}/reply`, { replyMessage });
    await fetchEnquiries();
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy">Customer Enquiries</h2>
      <div className="grid gap-4">
        {enquiries.length === 0 && <p className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">No enquiries yet.</p>}
        {enquiries.map((enq) => {
          const latestMessage = enq.messages?.length > 0 ? enq.messages[enq.messages.length - 1].message : 'No messages';
          
          return (
            <div 
              key={enq.id} 
              onClick={() => openChat(enq.id)}
              className="bg-white p-4 md:p-6 gap-3 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-brand transition cursor-pointer flex justify-between items-center"
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{enq.product?.name || 'General'}</span>
                  <span className="text-xs text-gray-500">{enq.customer?.name} ({enq.customer?.phone})</span>
                </div>
                <p className="text-gray-800 font-medium truncate">{latestMessage}</p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 items-center shrink-0">
                <div className="p-3 text-brand bg-blue-50 rounded-lg">
                  <MessageSquare size={20} />
                </div>
                <button onClick={(e) => handleDelete(enq.id, e)} className="p-3 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedEnquiry && (
        <EnquiryChat
          key={selectedEnquiry.id}
          enquiry={selectedEnquiry}
          title={selectedEnquiry.customer?.name || 'Customer'}
          subtitle={[selectedEnquiry.product?.name, selectedEnquiry.customer?.phone].filter(Boolean).join(' · ')}
          isMine={(msg) => msg.senderId !== selectedEnquiry.customerId}
          onSend={sendMessage}
          onClose={closeChat}
        />
      )}
    </div>
  );
}