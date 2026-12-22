import { useContext, useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const ROLE = { ADMIN: 'Admin', CUSTOMER: 'Customer', DEALER: 'Dealer', INSTALLER: 'Installer', SALES: 'Sales Manager', FRANCHISE: 'Franchise' };

// Upar right wala profile gol: dabane par naam aur Logout
export default function ProfileMenu() {
  const { user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-label="My account" aria-expanded={open} className="w-10 h-10 bg-brand rounded-full flex items-center justify-center text-white font-bold uppercase shadow-md">
        {user?.name?.charAt(0) || 'U'}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-50 w-60 bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="font-bold text-navy truncate">{user?.name}</p>
              <p className="text-xs text-gray-500">{ROLE[user?.role] || user?.role}{user?.phone ? ` · ${user.phone}` : ''}</p>
            </div>
            <button type="button" onClick={logout} className="w-full flex items-center gap-3 px-4 py-3.5 text-red-600 font-bold text-sm hover:bg-red-50">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </>
      )}
    </div>
  );
}
