import axios from 'axios';

/**
 * Axios client for communicating with the licensing backend API
 * Handles authentication, error handling, and base URL configuration
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Get API key from localStorage (set during login)
const getAuthHeader = () => {
  const apiKey = localStorage.getItem('apiKey');
  return {
    'x-api-key': apiKey || '',
  };
};

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add request interceptor to include API key
apiClient.interceptors.request.use(
  (config) => {
    config.headers = {
      ...config.headers,
      ...getAuthHeader(),
    };
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stored API key on unauthorized
      localStorage.removeItem('apiKey');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * License API endpoints
 */
export const licenseApi = {
  // Get all licenses with optional filters
  getAll: (params = {}) => apiClient.get('/api/v1/admin/licenses', { params }),

  // Get single license by ID
  getById: (id) => apiClient.get(`/api/v1/admin/licenses/${id}`),

  // Create new license
  create: (data) => apiClient.post('/api/v1/admin/licenses', data),

  // Update license
  update: (id, data) => apiClient.patch(`/api/v1/admin/licenses/${id}`, data),

  // Suspend license
  suspend: (id, reason = '') =>
    apiClient.patch(`/api/v1/admin/licenses/${id}/suspend`, { reason }),

  // Resume license
  resume: (id, reason = '') =>
    apiClient.patch(`/api/v1/admin/licenses/${id}/resume`, { reason }),

  // Delete license
  delete: (id) => apiClient.delete(`/api/v1/admin/licenses/${id}`),

  // Extend license expiry date
  extend: (id, newExpiryDate) =>
    apiClient.patch(`/api/v1/admin/licenses/${id}/extend`, { newExpiryDate }),

  // Get dashboard statistics
  getStats: () => apiClient.get('/api/v1/admin/stats'),
};

/**
 * Admin API endpoints
 */
export const adminApi = {
  // Get server status
  getStatus: () => apiClient.get('/api/v1/admin/status'),

  // Manually trigger expiry check
  triggerExpiryCheck: () => apiClient.post('/api/v1/admin/trigger-expiry-check'),
};

/**
 * Health check (no auth required)
 */
export const healthCheck = () => axios.get(`${API_BASE_URL}/health`);

export default apiClient;
