import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Auth APIs
export const authAPI = {
  register: (data: { email: string; name: string; user_type: string }) =>
    api.post('/auth/register', data),
  login: (email: string) => api.post('/auth/login', { email }),
};

// Voucher APIs
export const voucherAPI = {
  generateVoucher: (itineraryId: string) =>
    api.post('/vouchers/generate', null, { params: { itinerary_id: itineraryId } }),
  getItineraryByVoucher: (voucherCode: string) =>
    api.get(`/vouchers/${voucherCode}/itinerary`),
};

// Itinerary APIs
export const itineraryAPI = {
  create: (data: any) => api.post('/itineraries', data),
  get: (id: string) => api.get(`/itineraries/${id}`),
  getUserItineraries: (userId: string) => api.get(`/users/${userId}/itineraries`),
};

// Push Token APIs
export const pushTokenAPI = {
  register: (data: { user_id: string; expo_push_token: string; platform: string }) =>
    api.post('/push-tokens', data),
};

// Monument Recognition APIs
export const monumentAPI = {
  identify: (imageBase64: string, userId?: string) =>
    api.post('/monuments/identify', { image_base64: imageBase64, user_id: userId }),
};

// Trip Planning APIs
export const tripAPI = {
  createSearch: (data: any) => api.post('/trip-searches', data),
  getUserInterests: (userId: string) => api.get(`/users/${userId}/interests`),
};

// Quotation APIs
export const quotationAPI = {
  generate: (userId: string, tripSearchId: string) =>
    api.post('/quotations/generate', null, { params: { user_id: userId, trip_search_id: tripSearchId } }),
  get: (id: string) => api.get(`/quotations/${id}`),
};

export default api;
