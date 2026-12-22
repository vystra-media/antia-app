import Loader from '../components/Loader';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { ShoppingCart, Users, IndianRupee, AlertCircle, Clock, Store, Wrench, User, Search, Plus, Phone, ChevronRight, Briefcase } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { money } from '../utils/payments';

const STAGES = {
  ORDER_PLACED: ['Order Placed', 'bg-blue-500'],
  PRODUCTION: ['Production', 'bg-yellow-500'],
  DISPATCHED: ['Dispatched', 'bg-purple-500'],
  INSTALLATION: ['Installed', 'bg-green-500'],
  CANCELLED: ['Cancelled', 'bg-red-500'],
};

const card = 'bg-white rounded-2xl shadow-sm border border-gray-100';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get('/dashboard/admin-summary')
      .then(res => setStats(res.data.data))
      .catch(error => { console.error('Error fetching stats', error); setFailed(true); });
  }, []);

  if (failed) return <div className="p-8 text-center text-red-600">Could not load the dashboard. Please refresh.</div>;
  if (!stats) return <Loader text="Loading dashboard..." />;

  const users = stats.users || {};
  const stages = stats.stages || [];
  const visibleStages = stages.filter(s => s.status !== 'CANCELLED' || s.count > 0);
  const completed = stages.find(s => s.status === 'INSTALLATION')?.count || 0;
  const cancelled = stages.find(s => s.status === 'CANCELLED')?.count || 0;
  const remaining = stats.totalOrders - completed - cancelled;
  const salesData = Object.entries(stats.monthlySales || {}).map(([name, sales]) => ({ name, sales }));

  const moneyCards = [
    { title: 'Total Orders', value: stats.totalOrders, sub: `${remaining} remaining · ${completed} installed`, icon: ShoppingCart, color: 'bg-blue-500', link: '/admin/orders' },
    { title: 'Money Received', value: money(stats.totalRevenue), sub: 'All payments', icon: IndianRupee, color: 'bg-green-500', link: '/admin/payments' },
    { title: 'Money Pending', value: money(stats.pendingAmount), sub: `${stats.dueCount || 0} order(s)`, icon: Clock, color: 'bg-brand', link: '/admin/orders' },
    { title: 'Open Complaints', value: stats.openComplaints, sub: 'Open or in progress', icon: AlertCircle, color: 'bg-red-500', link: '/admin/complaints' },
  ];
  const peopleCards = [
    { title: 'All Users', value: stats.totalUsers, icon: Users, link: '/admin/users' },
    { title: 'Customers', value: users.CUSTOMER, icon: User, link: '/admin/users?role=CUSTOMER' },
    { title: 'Dealers', value: users.DEALER, icon: Store, link: '/admin/users?role=DEALER' },
    { title: 'Installers', value: users.INSTALLER, icon: Wrench, link: '/admin/users?role=INSTALLER' },
    { title: 'Sales Team', value: users.SALES, icon: Briefcase, link: '/admin/users?role=SALES' },
  ];
  const attention = [
    { label: 'New leads', count: stats.newLeads, link: '/admin/leads?status=NEW', icon: Briefcase },
    { label: 'Dealers waiting for KYC approval', count: stats.pendingKyc, link: '/admin/dealers', icon: Store },
    { label: 'New enquiries', count: stats.newEnquiries, link: '/admin/enquiries', icon: Search },
    { label: 'Orders without installer', count: stats.unassigned, link: '/admin/orders', icon: Wrench },
    { label: 'Open complaints', count: stats.openComplaints, link: '/admin/complaints', icon: AlertCircle },
  ].filter(item => item.count > 0);

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex justify-end">
        <Link to="/admin/create-order" className="bg-brand text-white px-4 py-2.5 rounded-lg font-bold flex items-center gap-2"><Plus size={18} /> Create Order</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        {moneyCards.map(({ title, value, sub, icon: Icon, color, link }) => (
          <Link key={title} to={link} className={`${card} p-4 md:p-5 hover:border-brand hover:shadow-md`}>
            <div className={`w-10 h-10 rounded-xl text-white flex items-center justify-center mb-3 ${color}`}><Icon size={20} /></div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-xl md:text-2xl font-bold text-navy break-words">{value}</p>
            <p className="text-xs text-gray-500 mt-1">{sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
        {peopleCards.map(({ title, value, icon: Icon, link }) => (
          <Link key={title} to={link} className={`${card} p-4 flex items-center gap-3 hover:border-brand hover:shadow-md`}>
            <div className="w-10 h-10 shrink-0 rounded-xl bg-brandLight text-brand flex items-center justify-center"><Icon size={20} /></div>
            <div>
              <p className="text-xs md:text-sm text-gray-500">{title}</p>
              <p className="text-xl font-bold text-navy">{value ?? 0}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <section className={`${card} p-4 md:p-6`}>
          <h3 className="text-lg font-bold text-navy">Orders by Stage</h3>
          <p className="text-sm text-gray-500 mb-4">{remaining} of {stats.totalOrders} orders still in progress</p>
          {visibleStages.map(({ status, count, pending }) => {
            const percent = stats.totalOrders ? Math.round((count / stats.totalOrders) * 100) : 0;
            return (
              <Link key={status} to={`/admin/orders?status=${status}`} className="block py-2.5">
                <div className="flex justify-between gap-3 text-sm mb-1.5">
                  <span className="font-semibold text-navy">{STAGES[status][0]}</span>
                  <span className="text-gray-600"><b className="text-navy">{count}</b> order(s) · {percent}%</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full ${STAGES[status][1]}`} style={{ width: `${percent}%` }} /></div>
                {pending > 0 && <p className="text-xs text-brand mt-1">Payment pending: {money(pending)}</p>}
              </Link>
            );
          })}
        </section>

        <section className={`${card} p-4 md:p-6`}>
          <h3 className="text-lg font-bold text-navy mb-3">Pending Payments</h3>
          {!stats.dues?.length && <p className="text-sm text-gray-500">No payment is pending.</p>}
          {stats.dues?.map(due => (
            <div key={due.id} className="flex items-center justify-between gap-3 py-2.5 border-b border-gray-100 last:border-0">
              <Link to={`/admin/orders/${due.id}`} className="min-w-0">
                <p className="font-semibold text-navy truncate">{due.name}</p>
                <p className="text-xs text-gray-500">{due.orderNo}</p>
              </Link>
              <div className="flex items-center gap-3">
                <p className="font-bold text-brand whitespace-nowrap">{money(due.balance)}</p>
                {due.phone && <a href={`tel:${due.phone}`} title={`Call ${due.name}`} className="p-2 rounded-lg bg-brandLight text-brand"><Phone size={16} /></a>}
              </div>
            </div>
          ))}
          {stats.dueCount > stats.dues?.length && <Link to="/admin/orders" className="block text-sm text-brand font-semibold pt-3">See all {stats.dueCount}</Link>}
        </section>

        <section className={`${card} p-4 md:p-6`}>
          <h3 className="text-lg font-bold text-navy mb-3">Needs Your Attention</h3>
          {attention.length === 0 && <p className="text-sm text-gray-500">Nothing is waiting.</p>}
          {attention.map(({ label, count, link, icon: Icon }) => (
            <Link key={label} to={link} className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
              <Icon size={18} className="text-brand shrink-0" />
              <span className="flex-1 text-sm text-gray-700">{label}</span>
              <b className="text-navy">{count}</b>
              <ChevronRight size={16} className="text-gray-400" />
            </Link>
          ))}
        </section>

        <section className={`${card} p-4 md:p-6`}>
          <h3 className="text-lg font-bold text-navy">Monthly Revenue</h3>
          <p className="text-sm text-gray-500 mb-4">Money received in the last 6 months</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} width={52} tickFormatter={(v) => (v >= 1000 ? `₹${v / 1000}k` : `₹${v}`)} />
                <Tooltip cursor={{ fill: 'transparent' }} formatter={(v) => [money(v), 'Received']} />
                <Bar dataKey="sales" fill="#910008" radius={[6, 6, 0, 0]} maxBarSize={48} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
