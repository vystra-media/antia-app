import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import Logo from '../assets/logo.png'; // Apna logo import karo (Rasta check kar lena)

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="ml-64 flex-1 flex flex-col min-h-screen">
        <header className="h-20 bg-white shadow-sm flex items-center justify-between px-8 sticky top-0 z-10 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-brand">Admin Dashboard</h2>
          </div>
          <div className="flex items-center gap-6">
            <NotificationBell />
            <div className="w-10 h-10 bg-brand rounded-full flex items-center justify-center text-white font-bold shadow-md shadow-brand/30">
              A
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