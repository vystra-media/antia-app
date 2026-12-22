import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Briefcase, ShoppingCart, MessageSquare, Search, Gift, Bell, User, Wrench, Menu } from 'lucide-react';

// Phone par neeche wale shortcut. Baaki sab "Menu" (sidebar) mein.
const ITEMS = {
  admin: [['Home', '/admin', LayoutDashboard], ['Catalogue', '/admin/catalogue', Package], ['Leads', '/admin/leads', Briefcase], ['Orders', '/admin/orders', ShoppingCart]],
  dealer: [['Catalogue', '/dealer/catalogue', Package], ['Leads', '/dealer/leads', Briefcase], ['Jobs', '/dealer', Wrench], ['Wishes', '/dealer/wishes', Gift]],
  sales: [['Catalogue', '/sales/catalogue', Package], ['Leads', '/sales/leads', Briefcase], ['Wishes', '/sales/wishes', Gift]],
  franchise: [['Home', '/franchise', LayoutDashboard], ['Catalogue', '/franchise/catalogue', Package], ['Leads', '/franchise/leads', Briefcase], ['Wishes', '/franchise/wishes', Gift]],
  customer: [['Home', '/customer', LayoutDashboard], ['Orders', '/customer/orders', ShoppingCart], ['Enquiries', '/customer/enquiries', Search], ['Help', '/customer/complaints', MessageSquare]],
  installer: [['Jobs', '/installer', Wrench], ['Catalogue', '/installer/catalogue', Package], ['Alerts', '/installer/notifications', Bell], ['Profile', '/installer/profile', User]],
};

export default function MobileNav({ onMenu }) {
  const { pathname } = useLocation();
  const section = pathname.split('/')[1];
  const items = ITEMS[section] || [];
  const isActive = (path) => pathname === path || (path.split('/').length > 2 && pathname.startsWith(`${path}/`));
  const item = 'flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 h-16 text-[11px] font-semibold';

  return (
    <nav aria-label="Quick menu" className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 flex pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      {items.map(([label, path, Icon]) => (
        <Link key={path} to={path} aria-current={isActive(path) ? 'page' : undefined} className={`${item} ${isActive(path) ? 'text-brand' : 'text-gray-500'}`}>
          <span className={`px-3 py-1 rounded-full ${isActive(path) ? 'bg-brandLight' : ''}`}><Icon size={20} /></span>
          <span className="truncate max-w-full">{label}</span>
        </Link>
      ))}
      <button type="button" onClick={onMenu} className={`${item} text-gray-500`}>
        <span className="px-3 py-1"><Menu size={20} /></span>
        <span>Menu</span>
      </button>
    </nav>
  );
}
