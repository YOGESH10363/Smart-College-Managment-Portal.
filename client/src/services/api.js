import axios from 'axios';

// Centralized Axios Configuration for MERN API with Tenant Header Interceptor
const api = axios.create({
  baseURL: '/api',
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

export default api;
