import { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    // Token check
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Doosre tab mein login/logout ho to is tab ko bhi refresh karo
  useEffect(() => {
    const syncSession = (e) => {
      if (e.key === null || (e.key === 'user' && e.newValue)) window.location.reload();
    };
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, []);

  const login = async (phone, password) => {
    // Login karte waqt purana token saaf karo
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    const res = await api.post('/auth/login', { phone, password });
    const { token, ...userData } = res.data.data;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.clear(); // Poora storage saaf karo
    setUser(null);
    window.location.href = '/login'; // Force redirect
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};