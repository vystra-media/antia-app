import { useState, useEffect } from 'react';
import api from '../api';
import Loader from '../components/Loader';
import WishCard from '../components/WishCard';

// Customer, Dealer aur Installer ke liye
export default function Wishes() {
  const [wishes, setWishes] = useState(null);

  useEffect(() => {
    api.get('/offers/active')
      .then(res => setWishes(res.data.data))
      .catch(error => { console.error(error); setWishes([]); });
  }, []);

  if (!wishes) return <Loader text="Loading wishes..." />;

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-navy">Festival Wishes</h2>
      {wishes.length === 0 && <div className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">No wishes yet.</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {wishes.map(w => <WishCard key={w.id} templateKey={w.bannerUrl} title={w.title} message={w.description} />)}
      </div>
    </div>
  );
}
