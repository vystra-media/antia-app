import { useState, useEffect } from 'react';
import api from '../api';
import { Tag, Clock, Gift, Sun, Snowflake, Star, Heart, PartyPopper } from 'lucide-react';

export default function CustomerOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await api.get('/offers/active');
        setOffers(res.data.data);
      } catch (error) { 
        console.error("Error fetching offers:", error); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchOffers();
  }, []);

  // SMART THEME LOGIC
  const getTheme = (title, type) => {
    const t = title.toLowerCase();
    
    // Diwali
    if (t.includes('diwali')) return { icon: <Sun size={80} />, color: 'from-orange-400 to-red-500' };
    // Christmas
    if (t.includes('christmas') || t.includes('xmas')) return { icon: <Snowflake size={80} />, color: 'from-green-500 to-emerald-700' };
    // New Year
    if (t.includes('new year')) return { icon: <PartyPopper size={80} />, color: 'from-purple-500 to-indigo-600' };
    // Valentine
    if (t.includes('valentine')) return { icon: <Heart size={80} />, color: 'from-pink-500 to-rose-600' };
    // General Wish
    if (type === 'WISH') return { icon: <Star size={80} />, color: 'from-yellow-400 to-orange-500' };
    
    // Default Offer
    return { icon: <Tag size={80} />, color: 'from-brand to-brandDark' };
  };

  if (loading) return <div className="p-8 text-center">Loading offers...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-navy mb-6">Special Offers & Wishes</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {offers.length === 0 ? (
          <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">
            No active offers at the moment.
          </div>
        ) : (
          offers.map((offer) => {
            const theme = getTheme(offer.title, offer.type);
            
            return (
              <div key={offer.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition relative group">
                {/* Dynamic Background and Icon */}
                <div className={`h-32 p-6 flex flex-col justify-center text-white relative overflow-hidden bg-gradient-to-r ${theme.color}`}>
                  <div className="absolute top-0 right-0 p-4 opacity-20">
                    {theme.icon}
                  </div>
                  <h3 className="text-2xl font-bold relative z-10">{offer.title}</h3>
                  {offer.discountPercent > 0 && <p className="text-lg font-medium opacity-90">{offer.discountPercent}% OFF</p>}
                </div>
                
                <div className="p-6">
                  <p className="text-gray-600 mb-2">{offer.description}</p>
                  {offer.product && (
                    <p className="text-sm font-bold text-brand mb-4 bg-brandLight w-fit px-2 py-1 rounded">Applicable on: {offer.product.name}</p>
                  )}
                  <div className="flex items-center justify-between text-sm font-semibold text-gray-500 border-t pt-4">
                    <span className="flex items-center gap-1"><Clock size={16}/> Ends: {new Date(offer.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}