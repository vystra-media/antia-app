import { useState, useEffect } from 'react';
import api from '../api';
import { Send, MessageSquare, X } from 'lucide-react';

export default function CustomerEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');

  const fetchEnquiries = async () => {
    try {
      const res = await api.get('/enquiries/my-enquiries');
      setEnquiries(res.data.data);
      if (selectedEnquiry) {
        setSelectedEnquiry(res.data.data.find(e => e.id === selectedEnquiry.id));
      }
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEnquiries(); }, []);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    try {
      await api.post(`/enquiries/${selectedEnquiry.id}/reply-customer`, { replyMessage });
      setReplyMessage('');
      fetchEnquiries();
    } catch (error) { alert("Failed"); }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy mb-4">My Enquiries</h2>
      <div className="grid gap-4">
        {enquiries.map((enq) => {
          const latestMessage = enq.messages?.length > 0 ? enq.messages[enq.messages.length - 1].message : 'No messages yet';
          return (
            <div key={enq.id} onClick={() => setSelectedEnquiry(enq)} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-brand transition cursor-pointer flex justify-between items-center">
              <div className="pr-4">
                <span className="bg-brandLight text-brand px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold">{enq.product?.name}</span>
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-md flex flex-col h-[80vh]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base md:text-xl font-bold text-navy">Chat: {selectedEnquiry.product?.name}</h3>
              <button onClick={() => setSelectedEnquiry(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-gray-50 p-3 md:p-4 rounded-xl space-y-3 mb-4">
              {selectedEnquiry.messages?.map((msg) => {
                const isCustomer = msg.senderId === selectedEnquiry.customerId;
                return (
                  <div key={msg.id} className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-2.5 md:p-3 rounded-xl text-xs md:text-sm max-w-[80%] ${isCustomer ? 'bg-brand text-white' : 'bg-white border'}`}>
                      {msg.message}
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleReply} className="flex gap-2">
              <input type="text" required value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} placeholder="Type reply..." className="flex-1 p-2 md:p-3 border rounded-lg text-sm outline-none" />
              <button type="submit" className="bg-brand text-white p-2 md:p-3 rounded-lg"><Send size={18} className="md:w-5 md:h-5" /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}