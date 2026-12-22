import AdminCreateOrder from './pages/AdminCreateOrder';
import InstallerDashboard from './pages/InstallerDashboard';
import AdminComplaints from './pages/AdminComplaints';
import AdminPayments from './pages/AdminPayments';
import AdminEnquiries from './pages/AdminEnquiries';
import AdminFeedback from './pages/AdminFeedback';
import AdminOrderDetail from './pages/AdminOrderDetail';
import AdminDealers from './pages/AdminDealers';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register'; 
import DealerRegister from './pages/DealerRegister'; 
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminUsers from './pages/AdminUsers';
import AdminCatalogue from './pages/AdminCatalogue';
import AdminOffers from './pages/AdminOffers';
import CustomerLayout from './components/CustomerLayout'; 
import CustomerHome from './pages/CustomerHome'; 
import CustomerOrders from './pages/CustomerOrders'; 
import CustomerComplaints from './pages/CustomerComplaints';
import CustomerOrderDetail from './pages/CustomerOrderDetail'; 
import CustomerEnquiries from './pages/CustomerEnquiries';
import CustomerOffers from './pages/CustomerOffers';
import DealerLayout from './components/DealerLayout';
import DealerDashboard from './pages/DealerDashboard';
import DealerCatalogue from './pages/DealerCatalogue';
import DealerOrderDetail from './pages/DealerOrderDetail';
import DealerOffers from './pages/DealerOffers';
import InstallerLayout from './components/InstallerLayout'; 
import InstallerNotifications from './pages/InstallerNotifications';
import InstallerProfile from './pages/InstallerProfile';
import { useContext } from 'react';
import RequestStatus from './components/RequestStatus';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/login" />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dealer-register" element={<DealerRegister />} />
      
      <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="dealers" element={<AdminDealers />} /> {/* Naya */}
        <Route path="catalogue" element={<AdminCatalogue />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="offers" element={<AdminOffers />} />
        <Route path="create-order" element={<AdminCreateOrder />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="feedback" element={<AdminFeedback />} />
      </Route>

      <Route path="/customer" element={<ProtectedRoute role="CUSTOMER"><CustomerLayout /></ProtectedRoute>}>
        <Route index element={<CustomerHome />} />
        <Route path="orders" element={<CustomerOrders />} />
        <Route path="orders/:id" element={<CustomerOrderDetail />} />
        <Route path="complaints" element={<CustomerComplaints />} />
        <Route path="enquiries" element={<CustomerEnquiries />} />
        <Route path="offers" element={<CustomerOffers />} />
      </Route>

      <Route path="/dealer" element={<ProtectedRoute role="DEALER"><DealerLayout /></ProtectedRoute>}>
        <Route index element={<DealerDashboard />} />
        <Route path="catalogue" element={<DealerCatalogue />} />
        <Route path="orders/:id" element={<DealerOrderDetail />} />
        <Route path="offers" element={<DealerOffers />} />
      </Route>

      <Route path="/installer" element={<ProtectedRoute role="INSTALLER"><InstallerLayout /></ProtectedRoute>}>
        <Route index element={<InstallerDashboard />} />
        <Route path="catalogue" element={<DealerCatalogue />} />
        <Route path="notifications" element={<InstallerNotifications />} />
        <Route path="profile" element={<InstallerProfile />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <RequestStatus />
      </Router>
    </AuthProvider>
  );
}