import axios from 'axios';

const api = axios.create({
  // Yahan Render wala live URL daala hai
  baseURL: 'https://antia-backend-avga.onrender.com/api/v1', 
});

// Automatically token attach karo agar login hai
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Session khatam ya account blocked ho to login page par bhejo
api.interceptors.response.use((res) => res, (error) => {
  if (error.response?.status === 401 && !error.config?.url?.startsWith('/auth/') && localStorage.getItem('token')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
  return Promise.reject(error);
});

export default api;