import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import EnquiryChat from '../components/EnquiryChat';
import { MessageSquare } from 'lucide-react';

export default function CustomerEnquiries() {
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
      const res = await api.get('/enquiries/my-enquiries');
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

  const sendMessage = async (replyMessage) => {
    await api.post(`/enquiries/${selectedEnquiry.id}/reply-customer`, { replyMessage });
    await fetchEnquiries();
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy mb-4">My Enquiries</h2>
      <div className="grid gap-4">
        {enquiries.length === 0 && <p className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">No enquiries yet. Open Home and tap Enquire Now on a product.</p>}
        {enquiries.map((enq) => {
          const latestMessage = enq.messages?.length > 0 ? enq.messages[enq.messages.length - 1].message : 'No messages yet';
          return (
            <div key={enq.id} onClick={() => openChat(enq.id)} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-brand transition cursor-pointer flex justify-between items-center">
              <div className="flex-1 min-w-0 pr-4">
                <span className="bg-brandLight text-brand px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold">{enq.product?.name || 'General'}</span>
                <p className="mt-2 text-gray-800 font-medium text-sm md:text-base truncate">{latestMessage}</p>
              </div>
              <div className="p-2 md:p-3 text-brand bg-brandLight rounded-lg flex-shrink-0">
                <MessageSquare size={18} className="md:w-5 md:h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {selectedEnquiry && (
        <EnquiryChat
          key={selectedEnquiry.id}
          enquiry={selectedEnquiry}
          title="Antia Interior Studios"
          subtitle={selectedEnquiry.product?.name}
          isMine={(msg) => msg.senderId === selectedEnquiry.customerId}
          onSend={sendMessage}
          onClose={closeChat}
        />
      )}
    </div>
  );
}