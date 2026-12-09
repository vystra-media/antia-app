import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, MessageSquare, LogOut, Search, Tag } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function CustomerSidebar() {
  const { logout } = useContext(AuthContext);
  const location = useLocation();

  const menuItems = [
    { name: 'Home', path: '/customer', icon: LayoutDashboard },
    { name: 'My Orders', path: '/customer/orders', icon: ShoppingBag },
    { name: 'Offers', path: '/customer/offers', icon: Tag }, // Naya Tab
    { name: 'Enquiries', path: '/customer/enquiries', icon: Search },
    { name: 'Complaints', path: '/customer/complaints', icon: MessageSquare },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 shadow-sm z-50">
      <div className="h-20 flex items-center justify-center border-b border-gray-100">
        <h1 className="text-xl font-bold text-brand">ANTIA INTERIORS</h1>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                    isActive ? 'bg-brand text-white shadow-md' : 'hover:bg-brandLight text-gray-600 hover:text-brand'
                  }`}
                >
                  <Icon size={20} className={isActive ? 'text-white' : 'text-gray-400'} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="p-4 border-t border-gray-100">
        <button onClick={logout} className="flex items-center gap-4 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-50 transition-all font-medium">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}