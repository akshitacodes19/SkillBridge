import axios from 'axios';
import { selectAuthToken, shouldUseAdminToken } from './authToken';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach token for all requests
api.interceptors.request.use((config) => {
  const userToken = localStorage.getItem('token');
  const adminToken = localStorage.getItem('adminToken');
  const token = selectAuthToken(config.url, userToken, adminToken);

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  return config;
});

// Add a response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const adminRequest = shouldUseAdminToken(error.config?.url);
      if (adminRequest) {
        localStorage.removeItem('adminToken');
      } else {
        localStorage.removeItem('token');
      }
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login';
      } else if (!adminRequest) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
export { selectAuthToken, shouldUseAdminToken };
