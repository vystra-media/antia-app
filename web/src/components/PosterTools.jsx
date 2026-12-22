import { useState, useEffect } from 'react';
import { drawPoster } from '../utils/poster';
import Loader from './Loader';
import { Download, Share2, MessageCircle } from 'lucide-react';

const readContact = () => { try { return localStorage.getItem('posterContact') || ''; } catch { return ''; } };
const waNumber = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '').replace(/^0+/, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

export default function PosterTools({ templateKey, title, message, recipients }) {
  const [contact, setContact] = useState(readContact);
  const [poster, setPoster] = useState(null); // { url, blob }
  const [note, setNote] = useState('');
  const [sentIds, setSentIds] = useState([]);

  useEffect(() => {
    let cancelled = false;
    setPoster(null);
    const timer = setTimeout(async () => {
      try {
        const canvas = document.createElement('canvas');
        await drawPoster(canvas, { templateKey, title, message, contact });
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!cancelled) setPoster({ blob, url: canvas.toDataURL('image/jpeg', 0.9) });
      } catch (error) { console.error(error); setNote('Could not create the poster.'); }
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [templateKey, title, message, contact]);

  const fileName = `antia-${templateKey || 'wish'}.png`;
  const file = poster ? new File([poster.blob], fileName, { type: 'image/png' }) : null;
  const canShare = !!file && !!navigator.canShare?.({ files: [file] });
  const caption = `${title}\n${message}\n— Antia Interior Studios`;

  const download = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(poster.blob);
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const share = async () => {
    try { await navigator.share({ files: [file], text: caption }); }
    catch (error) { if (error.name !== 'AbortError') setNote('Sharing did not work. Please download the poster.'); }
  };

  // Poster copy karke customer ki chat kholo; chat mein Ctrl+V se photo lag jaati hai
  const openChat = async (person) => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': poster.blob })]);
      setNote('Poster copied. In the chat press Ctrl+V (or long-press → Paste), then Send.');
    } catch {
      download();
      setNote('Poster downloaded. Attach it in the chat using the 📎 button, then Send.');
    }
    setSentIds(ids => [...ids, person.id]);
    window.open(`https://wa.me/${waNumber(person.phone)}?text=${encodeURIComponent(caption)}`, '_blank', 'noopener');
  };

  const changeContact = (e) => {
    setContact(e.target.value);
    try { localStorage.setItem('posterContact', e.target.value); } catch { /* storage band ho to bhi chale */ }
  };

  return (
    <div className="space-y-3">
      {poster ? <img src={poster.url} alt="Wish poster" className="w-full rounded-xl shadow" /> : <Loader text="Creating poster..." />}
      <input value={contact} onChange={changeContact} maxLength={70} placeholder="Phone / address line on poster (optional)" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand text-sm" />
      <div className="flex gap-2">
        <button type="button" disabled={!poster} onClick={download} className="flex-1 bg-gray-800 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"><Download size={18} /> Download</button>
        {canShare && <button type="button" onClick={share} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"><Share2 size={18} /> Share</button>}
      </div>
      {note && <p className="text-xs bg-green-50 text-green-800 p-3 rounded-lg">{note}</p>}
      <details className="border border-gray-200 rounded-xl">
        <summary className="p-3 cursor-pointer font-bold text-navy flex items-center gap-2"><MessageCircle size={18} className="text-green-600" /> Send on WhatsApp one by one ({recipients.length})</summary>
        <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 border-t border-gray-100">
          {recipients.length === 0 && <p className="p-3 text-sm text-gray-500">No one with a phone number.</p>}
          {recipients.map(person => (
            <div key={person.id} className="flex items-center justify-between gap-3 px-3 py-2">
              <div><p className="text-sm font-semibold text-navy">{person.name}</p><p className="text-xs text-gray-500">{person.phone}</p></div>
              <button type="button" disabled={!poster} onClick={() => openChat(person)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${sentIds.includes(person.id) ? 'bg-gray-100 text-gray-500' : 'bg-green-50 text-green-700'}`}>{sentIds.includes(person.id) ? 'Opened ✓' : 'Open chat'}</button>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
