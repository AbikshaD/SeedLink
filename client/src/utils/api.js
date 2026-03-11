import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sl_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Seedlings
export const getSeedlings = () => api.get('/seedlings');
export const getSeedling = (type) => api.get(`/seedlings/${type}`);

// Nurseries — pass lat/lon for distance sorting
export const getNurseries = (seedlingType, bookingType, lat, lon) => {
  let url = `/nurseries?seedlingType=${seedlingType}&bookingType=${bookingType}`;
  if (lat && lon) url += `&lat=${lat}&lon=${lon}`;
  return api.get(url);
};
export const getNursery = (id) => api.get(`/nurseries/${id}`);
export const updateNurseryInventory = (id, inventory) => api.put(`/nurseries/${id}/inventory`, { inventory });
export const updateNurseryProfile = (id, data) => api.put(`/nurseries/${id}/profile`, data);

// Bookings
export const createBooking = (data) => api.post('/bookings', data);
export const getMyBookings = () => api.get('/bookings/my');
export const getNurseryBookings = (nurseryId) => api.get(`/bookings/nursery/${nurseryId}`);
export const updateBookingStatus = (bookingId, bookingStatus, transportNotes) =>
  api.patch(`/bookings/${bookingId}/status`, { bookingStatus, transportNotes });
export const getBooking = (bookingId) => api.get(`/bookings/${bookingId}`);

export default api;
