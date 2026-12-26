import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Token keys only (all business data lives strictly in the Spring Boot + MySQL backend)
export const CUSTOMER_TOKEN_KEY = 'luxestay_customer_token';
export const ADMIN_TOKEN_KEY = 'luxestay_admin_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (config.skipAuth) return config;
  const useAdmin =
    config.authScope === 'admin' ||
    (config.url && config.url.startsWith('/admin'));
  const token = useAdmin
    ? localStorage.getItem(ADMIN_TOKEN_KEY)
    : localStorage.getItem(CUSTOMER_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.code === 'ECONNABORTED') {
    return 'Request timed out. Please verify the LuxeStay backend server is running and responsive.';
  }
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.message === 'Network Error') {
    return 'Cannot connect to LuxeStay backend server (http://localhost:8081). Ensure Spring Boot is running.';
  }
  return fallback;
}

// Auth APIs
export const authApi = {
  register: (payload) => api.post('/auth/register', payload, { skipAuth: true }),
  loginCustomer: (payload) => api.post('/auth/login', payload, { skipAuth: true }),
  loginAdmin: (payload) => api.post('/auth/admin/login', payload, { skipAuth: true }),
};

// User Profile APIs (Customer token)
export const userApi = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (payload) => api.put('/users/me', payload),
  changePassword: (payload) => api.put('/users/me/password', payload),
};

// Room APIs
export const roomApi = {
  getAll: (category) =>
    api.get('/rooms', {
      params: category && category !== 'ALL' ? { category } : {},
      skipAuth: true,
    }),
  searchAvailable: ({ checkIn, checkOut, guests, category }) =>
    api.get('/rooms/available', {
      params: {
        checkIn,
        checkOut,
        guests,
        ...(category && category !== 'ALL' ? { category } : {}),
      },
      skipAuth: true,
    }),
  getById: (id) => api.get(`/rooms/${id}`, { skipAuth: true }),
  // Admin room mutations
  create: (payload) => api.post('/rooms', payload, { authScope: 'admin' }),
  update: (id, payload) => api.put(`/rooms/${id}`, payload, { authScope: 'admin' }),
  toggleAvailability: (id) => api.patch(`/rooms/${id}/toggle-availability`, null, { authScope: 'admin' }),
  remove: (id) => api.delete(`/rooms/${id}`, { authScope: 'admin' }),
};

// Booking APIs (Customer token)
export const bookingApi = {
  create: (payload, idempotencyKey) =>
    api.post('/bookings', payload, {
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    }),
  getMyBookings: () => api.get('/bookings/my'),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
};

// Simulated Payment APIs (Customer token)
export const paymentApi = {
  initiate: (payload) => api.post('/payments/initiate', payload),
  simulateSuccess: (id, notes) => api.post(`/payments/${id}/simulate-success`, { notes }),
  simulateFailure: (id, notes) => api.post(`/payments/${id}/simulate-failure`, { notes }),
  getById: (id) => api.get(`/payments/${id}`),
};

// Admin APIs (Admin token)
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard', { authScope: 'admin' }),
  getBookings: ({ status, search } = {}) =>
    api.get('/admin/bookings', {
      params: {
        ...(status && status !== 'ALL' ? { status } : {}),
        ...(search ? { search } : {}),
      },
      authScope: 'admin',
    }),
  updateBookingStatus: (id, status) =>
    api.patch(`/admin/bookings/${id}/status`, { status }, { authScope: 'admin' }),
  getCustomers: (search) =>
    api.get('/admin/customers', {
      params: search ? { search } : {},
      authScope: 'admin',
    }),
  getCustomerBookings: (id) =>
    api.get(`/admin/customers/${id}/bookings`, { authScope: 'admin' }),
  getPayments: ({ method, status } = {}) =>
    api.get('/admin/payments', {
      params: {
        ...(method && method !== 'ALL' ? { method } : {}),
        ...(status && status !== 'ALL' ? { status } : {}),
      },
      authScope: 'admin',
    }),
  markCashReceived: (id) =>
    api.patch(`/admin/payments/${id}/mark-received`, null, { authScope: 'admin' }),
};

export default api;
