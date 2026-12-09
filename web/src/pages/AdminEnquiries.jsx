import { useState, useEffect } from 'react';
import api from '../api';
import { Phone, Trash2, MessageSquare, Send, X } from 'lucide-react';

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');

  const fetchEnquiries = async () => {
    try {
      const res = await api.get('/enquiries');
      setEnquiries(res.data.data);
      if (selectedEnquiry) {
        setSelectedEnquiry(res.data.data.find(e => e.id === selectedEnquiry.id));
      }
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEnquiries(); }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation(); // Card click ko rokne ke liye
    if (window.confirm("Delete this enquiry?")) {
      await api.delete(`/enquiries/${id}`);
      fetchEnquiries();
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    try {
      await api.post(`/enquiries/${selectedEnquiry.id}/reply`, { replyMessage });
      setReplyMessage('');
      fetchEnquiries();
    } catch (error) { alert("Failed"); }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy">Customer Enquiries</h2>
      <div className="grid gap-4">
        {enquiries.map((enq) => {
          const latestMessage = enq.messages?.length > 0 ? enq.messages[enq.messages.length - 1].message : 'No messages';
          
          return (
            <div 
              key={enq.id} 
              onClick={() => setSelectedEnquiry(enq)}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-brandBlue transition cursor-pointer flex justify-between items-center"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{enq.product?.name}</span>
                  <span className="text-xs text-gray-500">{enq.customer?.name} ({enq.customer?.phone})</span>
                </div>
                <p className="text-gray-800 font-medium truncate">{latestMessage}</p>
              </div>
              
              <div className="flex gap-2 items-center">
                <div className="p-3 text-brandBlue bg-blue-50 rounded-lg">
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

      {/* Chat Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md flex flex-col h-[80vh]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">Chat: {selectedEnquiry.customer?.name}</h3>
              <button onClick={() => setSelectedEnquiry(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-gray-50 p-4 rounded-xl space-y-3 mb-4">
              {selectedEnquiry.messages?.map((msg) => {
                const isAdmin = msg.senderId !== selectedEnquiry.customerId;
                return (
                  <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-xl text-sm max-w-[80%] ${isAdmin ? 'bg-brandBlue text-white' : 'bg-white border'}`}>
                      {msg.message}
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleReply} className="flex gap-2">
              <input type="text" required value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} placeholder="Type reply..." className="flex-1 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-brandBlue" />
              <button type="submit" className="bg-brandBlue text-white p-3 rounded-lg"><Send size={20} /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}