import { Outlet } from 'react-router-dom';
import CustomerSidebar from './CustomerSidebar';
import NotificationBell from './NotificationBell';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function CustomerLayout() {
  const { user } = useContext(AuthContext); // Context se user nikala

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <CustomerSidebar />
      <div className="ml-64 flex-1 flex flex-col min-h-screen">
        <header className="h-20 bg-white shadow-sm flex items-center justify-between px-8 sticky top-0 z-40">
          {/* Yahan Naam dikhaya hai */}
          <h2 className="text-2xl font-semibold text-navy">Hi, {user?.name || 'Customer'}</h2>
          <div className="flex items-center gap-4">
            <NotificationBell />
            <div className="w-10 h-10 bg-brand rounded-full flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0) || 'C'}
            </div>
          </div>
        </header>
        <main className="p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}