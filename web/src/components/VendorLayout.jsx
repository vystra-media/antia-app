import { Outlet } from 'react-router-dom';
import VendorSidebar from './VendorSidebar';
import NotificationBell from './NotificationBell';

export default function VendorLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <VendorSidebar />
      <div className="ml-64 flex-1 flex flex-col min-h-screen">
        <header className="h-20 bg-white shadow-sm flex items-center justify-between px-8 sticky top-0 z-40">
          <h2 className="text-2xl font-semibold text-navy">Vendor Dashboard</h2>
          <div className="flex items-center gap-4">
            <NotificationBell />
            <div className="w-10 h-10 bg-brandBlue rounded-full flex items-center justify-center text-white font-bold">
              V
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