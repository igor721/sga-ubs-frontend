import { mockApi } from './mockApi.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const USE_MOCKS = String(import.meta.env.VITE_USE_MOCKS ?? 'true').toLowerCase() === 'true';

async function request(path, options = {}) {
  const token = localStorage.getItem('sga_ubs_access_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || data?.message || 'Erro ao comunicar com a API.');
  }
  return data;
}

const realApi = {
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  registerPatient: (payload) => request('/patients/register', { method: 'POST', body: JSON.stringify(payload) }),
  listUsers: (role) => request(`/users?role=${role}`),
  createUser: (role, payload) => request(`/users`, { method: 'POST', body: JSON.stringify({ ...payload, role }) }),
  updateUser: (id, payload) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteUser: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  listSchedules: (filters = {}) => request(`/schedules?${new URLSearchParams(filters)}`),
  createSchedule: (payload) => request('/schedules', { method: 'POST', body: JSON.stringify(payload) }),
  updateSchedule: (id, payload) => request(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSchedule: (id) => request(`/schedules/${id}`, { method: 'DELETE' }),
  listAppointments: (filters = {}) => request(`/appointments?${new URLSearchParams(filters)}`),
  createAppointment: (payload) => request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  cancelAppointment: (id) => request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  listWaitlist: () => request('/waitlist'),
  joinWaitlist: (payload) => request('/waitlist', { method: 'POST', body: JSON.stringify(payload) }),
  getMetrics: () => request('/dashboard/metrics')
};

export const api = USE_MOCKS ? mockApi : realApi;
