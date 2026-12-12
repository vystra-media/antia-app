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

  const getTheme = (title, type) => {
    const t = title.toLowerCase();
    if (t.includes('diwali')) return { icon: <Sun size={60} className="md:w-20 md:h-20" />, color: 'from-orange-400 to-red-500' };
    if (t.includes('christmas') || t.includes('xmas')) return { icon: <Snowflake size={60} className="md:w-20 md:h-20" />, color: 'from-green-500 to-emerald-700' };
    if (t.includes('new year')) return { icon: <PartyPopper size={60} className="md:w-20 md:h-20" />, color: 'from-purple-500 to-indigo-600' };
    if (t.includes('valentine')) return { icon: <Heart size={60} className="md:w-20 md:h-20" />, color: 'from-pink-500 to-rose-600' };
    if (type === 'WISH') return { icon: <Star size={60} className="md:w-20 md:h-20" />, color: 'from-yellow-400 to-orange-500' };
    return { icon: <Tag size={60} className="md:w-20 md:h-20" />, color: 'from-brand to-brandDark' };
  };

  if (loading) return <div className="p-8 text-center">Loading offers...</div>;

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy mb-4 md:mb-6">Special Offers & Wishes</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {offers.length === 0 ? (
          <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">
            No active offers at the moment.
          </div>
        ) : (
          offers.map((offer) => {
            const theme = getTheme(offer.title, offer.type);
            return (
              <div key={offer.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition relative group">
                <div className={`h-28 md:h-32 p-4 md:p-6 flex flex-col justify-center text-white relative overflow-hidden bg-gradient-to-r ${theme.color}`}>
                  <div className="absolute top-0 right-0 p-4 opacity-20">
                    {theme.icon}
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold relative z-10">{offer.title}</h3>
                  {offer.discountPercent > 0 && <p className="text-base md:text-lg font-medium opacity-90">{offer.discountPercent}% OFF</p>}
                </div>
                
                <div className="p-4 md:p-6">
                  <p className="text-gray-600 text-sm md:text-base mb-2">{offer.description}</p>
                  <div className="flex items-center justify-between text-xs md:text-sm font-semibold text-gray-500 border-t pt-3 md:pt-4 mt-3 md:mt-4">
                    <span className="flex items-center gap-1"><Clock size={14}/> Ends: {new Date(offer.endDate).toLocaleDateString()}</span>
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