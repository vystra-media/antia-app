import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import api from '../api';
import { Bell, CheckCircle } from 'lucide-react';

export default function InstallerNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-navy mb-6">My Notifications</h2>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No notifications yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notif) => (
              <div key={notif.id} className={`p-4 flex gap-4 ${!notif.isRead ? 'bg-brandLight' : 'bg-white'}`}>
                <div className={`p-2 rounded-full h-fit ${!notif.isRead ? 'bg-brand text-white' : 'bg-gray-100 text-gray-500'}`}>
                  <Bell size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-navy">{notif.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{notif.body}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(notif.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                </div>
                {!notif.isRead && (
                  <button onClick={() => markAsRead(notif.id)} className="text-brand hover:text-brandDark self-start" title="Mark as read">
                    <CheckCircle size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}