import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_URL || 'https://sqlpilotbackend.onrender.com';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => {
    if (res.data && typeof res.data === 'object' && 'success' in res.data && 'data' in res.data) {
      res.data = res.data.data;
    }
    return res;
  },
  (err) => {
    const status = err.response?.status;
    const message = err.response?.data?.message || err.message;

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      toast.error(message || 'Session expired, please login again');
      setTimeout(() => { window.location.href = '/login'; }, 1500);
    }

    return Promise.reject(err.response?.data || err);
  }
);

export const authApi = {
  register: (data) => api.post('/api/auth/register', data),
  login:    (data) => api.post('/api/auth/login', data),
  logout:   ()     => api.post('/api/auth/logout'),
};

export const adminApi = {
  listUsers:    (params)         => api.get('/api/admin/users', { params }),
  toggleStatus: (userId)         => api.patch(`/api/admin/users/${userId}/toggle-status`),
};

export const dataApi = {
  executeSql:   (data)                 => api.post('/api/data/sql', data),
  getTableData: (projectId, tableName) => api.get(`/api/data/${projectId}/tables/${tableName}`),
  clearAll:     (projectId)            => api.delete(`/api/data/${projectId}/clear`),
  listTables:   (projectId)            => api.get(`/api/data/${projectId}/tables`),
};

export const projectsApi = {
  list:   ()     => api.get('/api/projects'),
  create: (data) => api.post('/api/projects', data),
  get:    (id)   => api.get(`/api/projects/${id}`),
};

export const schemaApi = {
  save: (data)      => api.post('/api/schema', data),
  get:  (projectId) => api.get(`/api/schema/${projectId}`),
};

export const promptApi = {
  generate: (data)   => api.post('/api/prompts/generate', data),
  history:  (params) => api.get('/api/prompts/history', { params }),
  get:      (id)     => api.get(`/api/prompts/${id}`),
};

export const queryApi = {
  execute: (data) => api.post('/api/query/execute', data),
};

export default api;