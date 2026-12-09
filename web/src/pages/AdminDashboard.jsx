import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { ShoppingCart, Users, IndianRupee, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#17A2E8', '#F7941D', '#8b5cf6', '#10b981', '#ef4444'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalOrders: 0, totalUsers: 0, totalRevenue: 0, openComplaints: 0, ordersByStage: [], monthlySales: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/admin-summary');
        setStats(res.data.data);
      } catch (error) {
        console.error("Error fetching stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const salesData = Object.keys(stats.monthlySales).map(month => ({
    name: month,
    sales: stats.monthlySales[month]
  }));

  const stageData = stats.ordersByStage.map(item => ({
    name: item.status.replace('_', ' '),
    value: item._count.status
  }));

  const statCards = [
    { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'bg-blue-500', link: '/admin/orders' },
    { title: 'Customers', value: stats.totalUsers, icon: Users, color: 'bg-green-500', link: '/admin/users' },
    { title: 'Revenue', value: `₹ ${stats.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-brandOrange', link: '/admin/payments' }, // Yahan link add kiya
    { title: 'Open Complaints', value: stats.openComplaints, icon: AlertCircle, color: 'bg-red-500', link: '/admin/complaints' },
  ];

  if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div 
              key={index} 
              onClick={() => stat.link && navigate(stat.link)}
              className={`bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-all ${
                stat.link ? 'cursor-pointer hover:shadow-md hover:border-brandBlue' : ''
              }`}
            >
              <div className={`p-4 rounded-xl text-white ${stat.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                <h3 className="text-2xl font-bold text-navy">{stat.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-navy mb-2">Monthly Revenue</h3>
          <p className="text-sm text-gray-500 mb-6">Total earnings per month</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value/1000}k`} width={60} />
                <Tooltip cursor={{fill: 'transparent'}} formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Bar dataKey="sales" fill="#17A2E8" radius={[6, 6, 0, 0]} maxBarSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-navy mb-2">Orders by Stage</h3>
          <p className="text-sm text-gray-500 mb-6">Current status of all orders</p>
          <div className="h-72 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}