import { useState } from 'react';
import api from '../api';
import { Star, Upload, ImagePlus } from 'lucide-react';

function Stars({ label, value, onChange }) {
  return (
    <div className="mb-4">
      <p className="text-sm font-medium mb-1">{label}</p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button type="button" key={star} aria-label={`${star} star`} onClick={() => onChange(star)}>
            <Star size={32} className={star <= value ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function CustomerFeedback({ orderId, onClose }) {
  const [rating, setRating] = useState(5);
  const [installerRating, setInstallerRating] = useState(5);
  const [review, setReview] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files);
    if (picked.length > 5) return alert('Select up to 5 files.');
    if (picked.some(f => f.size > 50 * 1024 * 1024)) return alert('Each file must be under 50 MB.');
    setFiles(picked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();
    data.append('overallRating', rating);
    data.append('installerRating', installerRating);
    data.append('reviewText', review);
    files.forEach(file => data.append('media', file));
    try {
      await api.post(`/orders/${orderId}/feedback`, data);
      alert('Thank you! Your feedback has been sent.');
      onClose(true);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3" onClick={(e) => e.stopPropagation()}>
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold text-navy mb-4">Give Feedback</h3>
        <form onSubmit={handleSubmit}>
          <Stars label="Product and service" value={rating} onChange={setRating} />
          <Stars label="Installer" value={installerRating} onChange={setInstallerRating} />
          <textarea value={review} onChange={(e) => setReview(e.target.value)} placeholder="Write your review or message..." className="w-full p-3 border rounded-lg mb-4 outline-none focus:ring-2 focus:ring-brand" rows="3"></textarea>
          <label className="flex items-center justify-center gap-2 border border-dashed border-brand text-brand rounded-lg py-3 cursor-pointer font-semibold">
            <ImagePlus size={18} /> {files.length ? `${files.length} file(s) selected` : 'Add photos or video'}
            <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" multiple className="hidden" onChange={pickFiles} />
          </label>
          <div className="flex justify-end gap-2 mt-6">
            <button type="button" onClick={() => onClose(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brandDark flex items-center gap-2 disabled:opacity-50">
              <Upload size={16} /> {loading ? 'Uploading...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
