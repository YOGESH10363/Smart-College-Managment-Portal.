import axios from 'axios';

// Resolve API base URL dynamically for Local Development vs Deployed Production
const API_BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

// Centralized Axios Configuration for MERN API with Tenant Header Interceptor
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  try {
    const savedUser = localStorage.getItem('college_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      if (user._id) config.headers['x-user-id'] = user._id;
      if (user.role) config.headers['x-user-role'] = user.role;
      if (user.rollNo) config.headers['x-user-rollno'] = user.rollNo;
      if (user.collegeId) config.headers['x-college-id'] = user.collegeId;
    }
    const selectedCollegeId = sessionStorage.getItem('selectedCollegeId');
    if (selectedCollegeId && !config.headers['x-college-id']) {
      config.headers['x-college-id'] = selectedCollegeId;
    }
  } catch (e) {}
  return config;
});

// Environment-aware static file URL helper
export const getFileUrl = (path) => {
  if (!path) return '#';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  
  const rawApiUrl = import.meta.env.VITE_API_URL || '';
  const domainBase = rawApiUrl.replace(/\/api\/?$/, '').replace(/\/$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  return domainBase ? `${domainBase}${cleanPath}` : cleanPath;
};

export default api;
