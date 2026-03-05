import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Machines API
export const machinesAPI = {
  getAll: () => api.get('/api/machines'),
  getById: (id) => api.get(`/api/machines/${id}`),
  create: (data) => api.post('/api/machines', data),
  update: (id, data) => api.put(`/api/machines/${id}`, data),
  delete: (id) => api.delete(`/api/machines/${id}`),
  getOverdue: () => api.get('/api/machines/overdue'),
  getDueSoon: (days = 7) => api.get('/api/machines/due-soon', { params: { days } }),
  getStatistics: () => api.get('/api/machines/statistics'),
};

// Tasks API
export const tasksAPI = {
  getAll: (params = {}) => api.get('/api/tasks', { params }),
  getById: (id) => api.get(`/api/tasks/${id}`),
  create: (data) => api.post('/api/tasks', data),
  update: (id, data) => api.put(`/api/tasks/${id}`, data),
  delete: (id) => api.delete(`/api/tasks/${id}`),
  getUpcoming: (days = 14) => api.get('/api/tasks/upcoming', { params: { days } }),
  getOverdue: () => api.get('/api/tasks/overdue'),
  getByMachine: (machineId, includeCompleted = false) => 
    api.get(`/api/tasks/by-machine/${machineId}`, { params: { include_completed: includeCompleted } }),
  scheduleAuto: (machineId) => api.post(`/api/tasks/schedule-auto/${machineId}`),
  getStatistics: () => api.get('/api/tasks/statistics'),
};

// Dashboard API
export const dashboardAPI = {
  getData: () => api.get('/api/dashboard'),
};

export default api;
