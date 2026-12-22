import { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft } from 'lucide-react';

// Admin aur Customer dono ke liye ek hi chat window
export default function EnquiryChat({ enquiry, title, subtitle, isMine, onSend, onClose }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const count = enquiry.messages?.length || 0;

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [count]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await onSend(text.trim());
      setText('');
    } catch (error) {
      alert('Message not sent. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const size = [
    enquiry.width && `Width ${enquiry.width} ft`,
    enquiry.height && `Height ${enquiry.height} ft`,
    enquiry.quantity && `Qty ${enquiry.quantity}`,
  ].filter(Boolean).join(' · ');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 md:p-4">
      <div className="bg-white w-full h-dvh md:h-[80vh] md:max-w-lg md:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center gap-3 p-3 border-b border-gray-100">
          <button type="button" onClick={onClose} aria-label="Close chat" className="p-2 text-gray-600"><ArrowLeft size={22} /></button>
          <div className="min-w-0">
            <h3 className="font-bold text-navy truncate">{title}</h3>
            <p className="text-xs text-gray-500 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-gray-50 p-3 space-y-2">
          {size && <p className="mx-auto w-fit bg-brandLight text-brand text-xs font-semibold px-3 py-1 rounded-full">{size}</p>}
          {enquiry.messages?.filter(m => m.message?.trim()).map((msg) => (
            <div key={msg.id} className={`flex ${isMine(msg) ? 'justify-end' : 'justify-start'}`}>
              <div className={`px-3 py-2 rounded-2xl text-sm max-w-[80%] whitespace-pre-wrap break-words ${isMine(msg) ? 'bg-brand text-white rounded-br-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'}`}>
                {msg.message}
                <span className={`block text-[10px] text-right mt-1 ${isMine(msg) ? 'text-white/70' : 'text-gray-400'}`}>
                  {new Date(msg.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form onSubmit={submit} className="flex gap-2 p-3 border-t border-gray-100">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." className="flex-1 min-w-0 px-4 py-3 border border-gray-200 rounded-full text-base outline-none focus:ring-2 focus:ring-brand" />
          <button type="submit" disabled={sending || !text.trim()} aria-label="Send" className="shrink-0 w-12 h-12 rounded-full bg-brand text-white flex items-center justify-center disabled:opacity-40"><Send size={20} /></button>
        </form>
      </div>
    </div>
  );
}
