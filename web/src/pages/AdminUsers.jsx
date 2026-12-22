import Loader from '../components/Loader';
import PasswordInput from '../components/PasswordInput';
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import { UserPlus, X, Search, Phone, MapPin } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [params, setParams] = useSearchParams();
  const roleFilter = params.get('role') || 'ALL';
  
  const [formData, setFormData] = useState({
    name: '', phone: '', password: '', role: 'CUSTOMER', city: '', branchId: ''
  });
  const [editing, setEditing] = useState(null);
  const [branches, setBranches] = useState([]);
  useEffect(() => { api.get('/branches').then(res => setBranches(res.data.data)).catch(console.error); }, []);
  const { user: me } = useContext(AuthContext);

  const emptyForm = { name: '', phone: '', password: '', role: 'CUSTOMER', city: '', branchId: '' };
  const openAdd = () => { setEditing(null); setFormData(emptyForm); setShowModal(true); };
  const openEdit = (u) => { setEditing(u); setFormData({ name: u.name, phone: u.phone, password: '', role: u.role, city: u.city || '', branchId: u.branchId || '' }); setShowModal(true); };

  const toggleBlock = async (u) => {
    if (!window.confirm(u.isActive ? `Block ${u.name}? They will not be able to login.` : `Unblock ${u.name}?`)) return;
    try {
      await api.patch(`/users/${u.id}`, { isActive: !u.isActive });
      fetchUsers();
    } catch (error) { alert(error.response?.data?.message || 'Failed to update user'); }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Delete ${u.name} (${u.phone}) permanently? This cannot be undone.`)) return;
    try {
      await api.delete(`/users/${u.id}`);
      fetchUsers();
    } catch (error) { alert(error.response?.data?.message || 'Failed to delete user'); }
  };

  const actions = (u) => (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => openEdit(u)} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 text-navy">Edit</button>
      {u.id !== me?.id && (
        <>
          <button onClick={() => toggleBlock(u)} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-yellow-50 text-yellow-700">{u.isActive ? 'Block' : 'Unblock'}</button>
          <button onClick={() => removeUser(u)} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 text-red-600">Delete</button>
        </>
      )}
    </div>
  );

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const { name, phone, city, password, branchId } = formData;
        await api.patch(`/users/${editing.id}`, { name, phone, city, password, branchId });
        if (password) alert('New password saved. Please share it with the user.');
      } else {
        await api.post('/users', formData);
      }
      setShowModal(false);
      setFormData(emptyForm);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save user");
    }
  };

  // Search Filter
  const filteredUsers = users.filter(u =>
    (roleFilter === 'ALL' || u.role === roleFilter) &&
    (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.phone.includes(searchTerm))
  );

  if (loading) return <Loader text="Loading users..." />;

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-xl md:text-2xl font-bold text-navy">Users Management</h2>
        <button onClick={openAdd} className="bg-brand text-white px-4 py-2.5 rounded-lg flex items-center gap-2 hover:bg-brandDark transition shadow-md w-full md:w-auto justify-center">
          <UserPlus size={18} /> Add New User
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Search by name or phone..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </div>

      <div className="chips flex flex-wrap gap-2">
        {[['ALL', 'All'], ['CUSTOMER', 'Customers'], ['DEALER', 'Dealers'], ['INSTALLER', 'Installers'], ['SALES', 'Sales'], ['FRANCHISE', 'Franchise'], ['ADMIN', 'Admins']].map(([role, label]) => (
          <button key={role} onClick={() => setParams(role === 'ALL' ? {} : { role })} className={`px-3 py-1.5 rounded-full text-sm font-semibold ${roleFilter === role ? 'bg-brand text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>
            {label} ({role === 'ALL' ? users.length : users.filter(u => u.role === role).length})
          </button>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 border-b">
            <tr>
              <th className="p-4 font-semibold text-sm">Name</th>
              <th className="p-4 font-semibold text-sm">Phone</th>
              <th className="p-4 font-semibold text-sm">Role</th>
              <th className="p-4 font-semibold text-sm">City</th>
              <th className="p-4 font-semibold text-sm">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-navy">{user.name}{!user.isActive && <span className="ml-2 text-xs font-bold text-red-600">Blocked</span>}</td>
                <td className="p-4 text-gray-600">{user.phone}</td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-brandLight text-brand rounded-full text-xs font-bold">{user.role}</span>
                </td>
                <td className="p-4 text-gray-500">{user.city || '-'}</td>
                <td className="p-4">{actions(user)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden grid gap-4">
        {filteredUsers.map((user) => (
          <div key={user.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-2">
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-navy text-lg">{user.name}{!user.isActive && <span className="ml-2 text-xs text-red-600">Blocked</span>}</h3>
              <span className="px-2 py-1 bg-brandLight text-brand rounded-md text-[10px] font-bold">{user.role}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone size={14} className="text-gray-400" /> {user.phone}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin size={14} className="text-gray-400" /> {user.city || 'City not provided'}
            </div>
            <div className="pt-2 border-t border-gray-100">{actions(user)}</div>
          </div>
        ))}
        {filteredUsers.length === 0 && (
          <div className="text-center p-6 text-gray-500 bg-white rounded-xl border">No users found.</div>
        )}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">{editing ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-brand outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Phone</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleChange} required className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-brand outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{editing ? 'New Password (leave blank to keep old)' : 'Password'}</label>
                <PasswordInput  name="password" value={formData.password} onChange={handleChange} required={!editing} minLength={6} autoComplete="new-password" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-brand outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Role</label>
                <select name="role" value={formData.role} onChange={handleChange} disabled={!!editing} className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-brand outline-none bg-white">
                  <option value="CUSTOMER">Customer</option>
                  <option value="DEALER">Dealer</option>
                  <option value="INSTALLER">Installer</option>
                  <option value="SALES">Sales Manager</option>
                  <option value="ADMIN">Admin</option>
                  {formData.role === 'FRANCHISE' && <option value="FRANCHISE">Franchise Owner</option>}
                </select>
              </div>
              {['DEALER', 'SALES', 'INSTALLER'].includes(formData.role) && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Branch / Franchise</label>
                  <select name="branchId" value={formData.branchId} onChange={handleChange} className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-brand outline-none bg-white">
                    <option value="">Not set (Antia company)</option>
                    {branches.map(b => <option key={b.id} value={b.id}>{b.name}{b.marginPercent != null ? ' (Franchise)' : ''}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">City</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-brand outline-none" />
              </div>
              <button type="submit" className="w-full bg-brand text-white py-3 rounded-lg font-bold hover:bg-brandDark transition mt-4">{editing ? 'Save Changes' : 'Create User'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}