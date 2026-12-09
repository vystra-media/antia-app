import { useState } from 'react';
import api from '../api';
import { Star, Upload } from 'lucide-react';

export default function CustomerFeedback({ orderId, onClose }) {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post(`/orders/${orderId}/feedback`, { 
        overallRating: rating, 
        reviewText: review 
      });
      alert('Feedback submitted!');
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h3 className="text-xl font-bold text-navy mb-4">Give Feedback</h3>
        <form onSubmit={handleSubmit}>
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button type="button" key={star} onClick={() => setRating(star)}>
                <Star size={32} className={star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
              </button>
            ))}
          </div>
          <textarea 
            value={review} 
            onChange={(e) => setReview(e.target.value)} 
            placeholder="Write your review..." 
            className="w-full p-3 border rounded-lg mb-4 outline-none focus:ring-2 focus:ring-brandBlue" 
            rows="3"
          ></textarea>

          <div className="flex justify-end gap-2 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-brandBlue text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 disabled:opacity-50">
              <Upload size={16} /> {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}