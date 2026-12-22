import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Package, Gift, LogOut, X } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Logo from '../assets/logo.png';

export default function SalesSidebar({ isOpen, setIsOpen }) {
  const { logout, user } = useContext(AuthContext);
  const franchise = user?.role === 'FRANCHISE';
  const base = franchise ? '/franchise' : '/sales';
  const location = useLocation();

  const menuItems = [
    ...(franchise ? [{ name: 'Dashboard', path: base, icon: LayoutDashboard }] : []),
    { name: 'Catalogue', path: `${base}/catalogue`, icon: Package },
    { name: 'Leads', path: `${base}/leads`, icon: Briefcase },
    { name: 'Wishes', path: `${base}/wishes`, icon: Gift },
  ];

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={() => setIsOpen(false)} />
      )}

      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col h-[100dvh] pb-[env(safe-area-inset-bottom)] shadow-xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-gray-100">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-lg overflow-hidden shadow-sm bg-white">
               <img src={Logo} alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div className="ml-3">
              <h2 className="font-bold text-navy text-sm">Antia</h2>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest">{franchise ? 'Franchise' : 'Sales'}</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-gray-500 hover:text-red-500">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <Link to={item.path} onClick={() => setIsOpen(false)} className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-brand text-white shadow-md' : 'hover:bg-brandLight text-gray-600 hover:text-brand'}`}>
                    <Icon size={20} className={isActive ? 'text-white' : 'text-gray-400'} />
                    <span className="font-medium text-sm">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        
        <div className="p-4 border-t border-gray-100">
          <button onClick={logout} className="flex items-center gap-4 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-50 transition-all font-medium text-sm">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}