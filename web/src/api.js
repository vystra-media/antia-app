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

export default api;