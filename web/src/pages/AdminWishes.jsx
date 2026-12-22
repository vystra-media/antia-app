import { useState, useEffect } from 'react';
import api from '../api';
import Loader from '../components/Loader';
import WishCard from '../components/WishCard';
import { FESTIVALS } from '../utils/festivals';
import { X, Send, Trash2 } from 'lucide-react';

const AUDIENCES = { ALL: 'Everyone', CUSTOMER: 'Customers', DEALER: 'Dealers', INSTALLER: 'Installers' };

export default function AdminWishes() {
  const [sent, setSent] = useState(null);
  const [draft, setDraft] = useState(null);

  const fetchSent = async () => {
    try {
      const res = await api.get('/offers');
      setSent(res.data.data);
    } catch (error) { console.error(error); setSent([]); }
  };

  useEffect(() => { fetchSent(); }, []);

  const choose = (f) => setDraft({ templateKey: f.key, title: f.title, message: f.message, audience: 'ALL' });
  const change = (e) => setDraft({ ...draft, [e.target.name]: e.target.value });

  const send = async (e) => {
    e.preventDefault();
    if (!window.confirm(`Send "${draft.title}" to ${AUDIENCES[draft.audience]}?`)) return;
    try {
      await api.post('/offers', draft);
      setDraft(null);
      await fetchSent();
    } catch (error) { alert(error.response?.data?.message || 'Failed to send wish'); }
  };

  const remove = async (wish) => {
    if (!window.confirm(`Delete "${wish.title}"?`)) return;
    try {
      await api.delete(`/offers/${wish.id}`);
      await fetchSent();
    } catch (error) { alert('Failed to delete wish'); }
  };

  const input = 'w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand';

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-navy">Festival Wishes</h2>
        <p className="text-sm text-gray-500">Choose a festival, check the message and send.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
        {FESTIVALS.map(f => (
          <button key={f.key} type="button" onClick={() => choose(f)} className="text-left rounded-2xl">
            <WishCard templateKey={f.key} title={f.name} small />
          </button>
        ))}
      </div>

      <h3 className="text-lg font-bold text-navy pt-2">Sent Wishes</h3>
      {!sent ? <Loader /> : sent.length === 0 ? (
        <p className="p-6 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">Nothing sent yet.</p>
      ) : (
        <div className="grid gap-3">
          {sent.map(w => (
            <div key={w.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-navy">{w.title}</p>
                <p className="text-xs text-gray-500">{new Date(w.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {AUDIENCES[w.audience] || w.audience}</p>
              </div>
              <button onClick={() => remove(w)} title="Delete wish" className="p-2 rounded-lg bg-red-50 text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      )}

      {draft && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-5 rounded-2xl shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-bold text-navy">Send Wish</h3>
              <button type="button" onClick={() => setDraft(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            <WishCard templateKey={draft.templateKey} title={draft.title} message={draft.message} />
            <form onSubmit={send} className="space-y-3 mt-4">
              <input name="title" required value={draft.title} onChange={change} className={input} />
              <textarea name="message" required rows="3" value={draft.message} onChange={change} className={input} />
              <select name="audience" value={draft.audience} onChange={change} className={input}>
                {Object.entries(AUDIENCES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <button type="submit" className="w-full bg-brand text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"><Send size={18} /> Send Wish</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
