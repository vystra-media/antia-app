import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Bell } from 'lucide-react';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      try {
        await api.patch(`/notifications/${notif.id}/read`);
        fetchNotifications();
      } catch (error) { console.error(error); }
    }

    setIsOpen(false);
    
    // NAYA LOGIC: Kaunse page par bhejna hai
    if (notif.type === 'ENQUIRY' || notif.type === 'ENQUIRY_REPLY') {
       const chat = notif.data?.enquiryId ? `?open=${notif.data.enquiryId}` : '';
       if(window.location.pathname.includes('/admin')) navigate(`/admin/enquiries${chat}`);
       else navigate(`/customer/enquiries${chat}`);
    } 
    else if (notif.type === 'COMPLAINT_STATUS' || notif.type === 'COMPLAINT_MSG') {
       if(window.location.pathname.includes('/admin')) navigate('/admin/complaints');
       else navigate('/customer/complaints');
    } 
    else if (notif.type === 'FRANCHISE') {
       navigate('/franchise');
    }
    else if (notif.type === 'LEAD') {
       navigate(`/${window.location.pathname.split('/')[1]}/leads`);
    }
    else if (notif.type === 'JOB_ASSIGNED') {
       if(window.location.pathname.startsWith('/dealer')) navigate(notif.data?.orderId ? `/dealer/orders/${notif.data.orderId}` : '/dealer');
       else navigate('/installer');
    }
    else if (notif.type === 'DEALER_KYC') {
       navigate('/admin/dealers');
    }
    else if (notif.type === 'ORDER_STATUS') {
       if(window.location.pathname.includes('/admin')) navigate('/admin/orders');
       else navigate(notif.data?.orderId ? `/customer/orders/${notif.data.orderId}` : '/customer/orders');
    } 
    else if (notif.type === 'FEEDBACK') {
       navigate('/admin/feedback');
    }
    else if (notif.type === 'OFFER') {
       const section = window.location.pathname.split('/')[1];
       navigate(`/${section}/wishes`);
    }
  };

  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition">
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
          <div className="bg-gray-50 p-3 border-b flex justify-between items-center">
            <h3 className="font-bold text-navy">Notifications</h3>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-gray-500 text-sm">No notifications yet.</p>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition ${!notif.isRead ? 'bg-blue-50' : 'bg-white'}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold text-navy text-sm">{notif.title}</p>
                      <p className="text-gray-600 text-xs mt-1">{notif.body}</p>
                      <p className="text-gray-400 text-[10px] mt-2">{new Date(notif.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                    </div>
                    {!notif.isRead && <span className="w-2 h-2 bg-brand rounded-full mt-1"></span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}