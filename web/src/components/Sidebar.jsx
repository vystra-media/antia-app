import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Users, Package, MessageSquare, Tag, LogOut, IndianRupee, Search, Star } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Logo from '../assets/logo.png';

export default function Sidebar() {
  const { logout } = useContext(AuthContext);
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingCart },
    { name: 'Payments', path: '/admin/payments', icon: IndianRupee },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Catalogue', path: '/admin/catalogue', icon: Package },
    { name: 'Enquiries', path: '/admin/enquiries', icon: Search },
    { name: 'Complaints', path: '/admin/complaints', icon: MessageSquare },
    { name: 'Feedback', path: '/admin/feedback', icon: Star },
    { name: 'Offers', path: '/admin/offers', icon: Tag },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 shadow-sm z-50">
      
      {/* Logo Section */}
      <div className="h-24 flex items-center px-6 border-b border-gray-100">
        <div className="w-14 h-14 rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white">
           <img src={Logo} alt="Antia Logo" className="w-full h-full object-contain p-1" />
        </div>
        <div className="ml-3">
          <h2 className="font-bold text-navy text-lg tracking-tight">Antia</h2>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">Interior Studios</p>
        </div>
      </div>

      {/* Menu Items */}
      <div className="flex-1 overflow-y-auto py-6">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                    isActive 
                    ? 'bg-brand text-white shadow-md shadow-brand/20' 
                    : 'hover:bg-brandLight text-gray-600 hover:text-brand'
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
      
      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={logout}
          className="flex items-center gap-4 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-50 transition-all font-medium"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}