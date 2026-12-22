import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Outlet } from 'react-router-dom';
import SalesSidebar from './SalesSidebar';
import MobileNav from './MobileNav';
import NotificationBell from './NotificationBell';
import { Menu } from 'lucide-react';

export default function SalesLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const franchise = useContext(AuthContext).user?.role === 'FRANCHISE';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SalesSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex-1 min-w-0 flex flex-col min-h-screen w-full md:ml-64 transition-all duration-300">
        <header className="h-16 md:h-20 bg-white shadow-sm flex items-center justify-between px-4 md:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-gray-700 hover:text-brand p-2">
              <Menu size={24} />
            </button>
            <h2 className="text-lg md:text-2xl font-bold text-brand">{franchise ? 'Franchise Dashboard' : 'Sales Dashboard'}</h2>
          </div>

          <div className="flex items-center gap-4">
            <NotificationBell />
            <div className="w-8 h-8 md:w-10 md:h-10 bg-brand rounded-full flex items-center justify-center text-white font-bold text-sm md:text-base shadow-md">
              {franchise ? 'F' : 'S'}
            </div>
          </div>
        </header>

        <main className="p-4 md:p-8 flex-1">
          <Outlet />
        </main>
        <MobileNav onMenu={() => setIsSidebarOpen(true)} />
      </div>
    </div>
  );
}