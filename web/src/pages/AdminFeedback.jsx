import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Star, Download, X } from 'lucide-react';

export default function AdminFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const res = await api.get('/feedback');
        setFeedbacks(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, []);

  if (loading) return <Loader text="Loading feedback..." />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy">Customer Feedback</h2>

      <div className="grid gap-6">
        {feedbacks.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl text-center text-gray-500 border border-gray-100">
            No feedback received yet.
          </div>
        ) : (
          feedbacks.map((fb) => (
            <div key={fb.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-navy text-lg">{fb.customer?.name}</h3>
                  <p className="text-sm text-gray-500">Order: <Link to={`/admin/orders/${fb.order?.id}`} className="text-brand font-semibold underline">{fb.order?.orderNo}</Link></p>
                  {fb.installerRating && <p className="text-sm text-gray-500">Installer rating: {fb.installerRating}/5</p>}
                </div>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill={i < fb.overallRating ? "currentColor" : "none"} className={i < fb.overallRating ? "text-yellow-400" : "text-gray-300"} />
                  ))}
                </div>
              </div>
              
              <p className="text-gray-700 italic mb-4">"{fb.reviewText || 'No review text'}"</p>

              {/* Media Section */}
              {fb.media && fb.media.length > 0 && (
                <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-100">
                  {fb.media.map((m) => {
                    const imagePath = m.url.startsWith('/') ? `https://antia-backend-avga.onrender.com${m.url}` : m.url;
                    
                    return (
                      <div 
                        key={m.id} 
                        className="relative cursor-pointer group"
                        onClick={() => setSelectedMedia({ url: imagePath, type: m.type })}
                      >
                        {m.type === 'VIDEO' ? (
                          <video src={imagePath} className="w-32 h-32 object-cover rounded-lg border group-hover:opacity-80 transition" />
                        ) : (
                          <img src={imagePath} alt="Feedback" className="w-32 h-32 object-cover rounded-lg border group-hover:opacity-80 transition" />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black bg-opacity-30 rounded-lg">
                          <span className="text-white text-xs font-bold">View Full</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Full Image/Video Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-50 p-4">
          <div className="w-full max-w-4xl flex justify-between items-center mb-4">
            <a 
              href={selectedMedia.url} 
              download 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-brand text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-brandDark transition"
            >
              <Download size={18} /> Download
            </a>
            <button onClick={() => setSelectedMedia(null)} className="text-white hover:text-red-400">
              <X size={32} />
            </button>
          </div>
          
          <div className="w-full max-w-4xl max-h-[80vh] flex items-center justify-center bg-gray-900 rounded-xl overflow-hidden">
            {selectedMedia.type === 'VIDEO' ? (
              <video src={selectedMedia.url} controls autoPlay className="max-w-full max-h-[80vh] object-contain" />
            ) : (
              <img src={selectedMedia.url} alt="Full View" className="max-w-full max-h-[80vh] object-contain" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}