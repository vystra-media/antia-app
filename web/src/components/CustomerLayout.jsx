import { useState, useContext } from 'react';
import { Outlet } from 'react-router-dom';
import CustomerSidebar from './CustomerSidebar';
import NotificationBell from './NotificationBell';
import { AuthContext } from '../context/AuthContext';
import { Menu } from 'lucide-react';
import Logo from '../assets/logo.png';

export default function CustomerLayout() {
  const { user } = useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar state

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <CustomerSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen w-full md:ml-64 transition-all duration-300">
        
        {/* Header */}
        <header className="h-16 md:h-20 bg-white shadow-sm flex items-center justify-between px-4 md:px-8 sticky top-0 z-30">
          
          {/* Mobile Menu Button & Logo */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="md:hidden text-gray-700 hover:text-brand p-2"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg md:text-2xl font-semibold text-navy truncate max-w-[150px] md:max-w-none">
              Hi, {user?.name || 'Customer'}
            </h2>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <NotificationBell />
            <div className="w-8 h-8 md:w-10 md:h-10 bg-brand rounded-full flex items-center justify-center text-white font-bold text-sm md:text-base shadow-md">
              {user?.name?.charAt(0) || 'C'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}