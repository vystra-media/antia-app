import axios from 'axios';

const api = axios.create({
  // Yahan Render wala live URL daala hai
  baseURL: 'https://antia-backend-avga.onrender.com/api/v1', 
});

// Loading dikhane ke liye chal rahi requests gino
let saving = 0, total = 0, lastButton = null;
document.addEventListener('click', (e) => { lastButton = e.target.closest?.('button') || null; }, true);
const announce = () => window.dispatchEvent(new CustomEvent('api-busy', { detail: { saving, total } }));

const start = (config) => {
  config.isSave = config.method !== 'get' && !config.url.startsWith('/notifications');
  total += 1;
  if (config.isSave) {
    saving += 1;
    config.button = lastButton;
    lastButton?.setAttribute('data-busy', '');
  }
  announce();
};

const finish = (config) => {
  if (!config) return;
  total -= 1;
  if (config.isSave) {
    saving -= 1;
    config.button?.removeAttribute('data-busy');
  }
  announce();
};

// Automatically token attach karo agar login hai
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  start(config);
  return config;
});

api.interceptors.response.use((res) => {
  finish(res.config);
  const { isSave, method, url } = res.config;
  // Login/register aur chat mein alag message ki zaroorat nahi
  if (isSave && !/^\/auth\/|reply|interact/.test(url)) {
    window.dispatchEvent(new CustomEvent('api-done', { detail: method === 'delete' ? 'Deleted' : 'Saved' }));
  }
  return res;
}, (error) => {
  finish(error.config);
  return Promise.reject(error);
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