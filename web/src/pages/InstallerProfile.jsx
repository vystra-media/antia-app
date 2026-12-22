import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Phone, Briefcase, MapPin, CheckCircle } from 'lucide-react';

export default function InstallerProfile() {
  const { user } = useContext(AuthContext);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-navy mb-6">My Profile</h2>
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-6 mb-8 border-b pb-8">
          <div className="w-24 h-24 bg-brand rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-brand/30">
            {user?.name?.charAt(0) || 'I'}
          </div>
          <div>
            <h3 className="text-lg md:text-2xl font-bold text-navy break-words">{user?.name}</h3>
            <p className="text-brand font-semibold flex items-center gap-1 mt-1">
              <CheckCircle size={16} /> Installer
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-gray-50 rounded-lg text-gray-500"><Phone size={20} /></div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold">Phone Number</p>
              <p className="font-semibold text-navy">{user?.phone}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-gray-50 rounded-lg text-gray-500"><MapPin size={20} /></div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold">City</p>
              <p className="font-semibold text-navy">{user?.city || 'Not provided'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-gray-50 rounded-lg text-gray-500"><Briefcase size={20} /></div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold">Experience</p>
              <p className="font-semibold text-navy">2 Years</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}