import PasswordInput from '../components/PasswordInput';
import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Lock, Phone, ArrowRight, Loader2 } from 'lucide-react';
import Logo from '../assets/logo.png';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const user = await login(phone, password);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'CUSTOMER') navigate('/customer');
      else if (user.role === 'DEALER') navigate('/dealer/catalogue');
      else if (user.role === 'SALES') navigate('/sales/catalogue');
      else if (user.role === 'INSTALLER') navigate('/installer/catalogue');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand rounded-full mix-blend-multiply filter blur-3xl opacity-5"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-brandDark rounded-full mix-blend-multiply filter blur-3xl opacity-5"></div>

      <div className="bg-white p-6 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] w-full max-w-sm z-10 border border-gray-100">
        <div className="text-center mb-4 flex flex-col items-center">
          <div className="w-14 h-14 rounded-xl overflow-hidden shadow-sm mb-2 border border-gray-100">
             <img src={Logo} alt="Logo" className="w-full h-full object-contain p-1" />
          </div>
          <h1 className="text-xl font-bold text-brand mb-1">Antia Interior Studios</h1>
          <p className="text-gray-500 text-xs">Sign in to manage your orders</p>
        </div>

        {error && <div className="bg-red-50 text-red-500 p-2 rounded-lg mb-3 text-xs text-center font-medium border border-red-100">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                <Phone className="h-4 w-4 text-brand" />
              </div>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm"
                placeholder="e.g. 9999999999" required disabled={isLoading} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                <Lock className="h-4 w-4 text-brand" />
              </div>
              <PasswordInput  value={password} onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand outline-none text-sm"
                placeholder="••••••••" required disabled={isLoading} />
            </div>
          </div>

          <div className="text-right">
            <button type="button" onClick={() => setShowForgot(!showForgot)} className="text-xs text-brand font-semibold hover:underline">Forgot password?</button>
          </div>
          {showForgot && <p className="text-xs text-gray-700 bg-brandLight p-3 rounded-lg">Please contact Antia Interior Studios admin. They will set a new password for your account.</p>}

          <button type="submit" disabled={isLoading}
            className="w-full flex justify-center py-2.5 px-4 rounded-lg shadow-md shadow-brand/20 text-sm font-bold text-white bg-brand hover:bg-brandDark transition-all items-center gap-2 mt-2 disabled:opacity-70">
            {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing In...</> : <>Sign In <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>

        <div className="mt-4 text-center text-xs">
          <p className="text-gray-600">
            New customer? <Link to="/register" className="text-brand font-bold hover:underline">Register here</Link>
          </p>
          <p className="text-gray-600 mt-1">
            Are you a Dealer? <Link to="/dealer-register" className="text-brand font-bold hover:underline">Join as Dealer</Link>
          </p>
        </div>
      </div>
    </div>
  );
}