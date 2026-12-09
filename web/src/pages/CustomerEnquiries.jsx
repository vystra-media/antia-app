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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy">My Enquiries</h2>
      <div className="grid gap-4">
        {enquiries.map((enq) => {
          // Latest message nikaalo
          const latestMessage = enq.messages?.length > 0 ? enq.messages[enq.messages.length - 1].message : 'No messages yet';
          
          return (
            <div 
              key={enq.id} 
              onClick={() => setSelectedEnquiry(enq)} // Poora card clickable
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-brandBlue transition cursor-pointer flex justify-between items-center"
            >
              <div>
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{enq.product?.name}</span>
                <p className="mt-2 text-gray-800 font-medium truncate max-w-md">{latestMessage}</p>
              </div>
              <div className="p-3 text-brandBlue bg-blue-50 rounded-lg">
                <MessageSquare size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chat Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md flex flex-col h-[80vh]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">Chat: {selectedEnquiry.product?.name}</h3>
              <button onClick={() => setSelectedEnquiry(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-gray-50 p-4 rounded-xl space-y-3 mb-4">
              {selectedEnquiry.messages?.map((msg) => {
                const isCustomer = msg.senderId === selectedEnquiry.customerId;
                return (
                  <div key={msg.id} className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-xl text-sm max-w-[80%] ${isCustomer ? 'bg-brandBlue text-white' : 'bg-white border'}`}>
                      {msg.message}
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleReply} className="flex gap-2">
              <input type="text" required value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} placeholder="Type reply..." className="flex-1 p-3 border rounded-lg outline-none" />
              <button type="submit" className="bg-brandBlue text-white p-3 rounded-lg"><Send size={20} /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}