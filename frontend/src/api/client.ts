import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url || '';
    const detail: string = String(error.response?.data?.detail || '').toLowerCase();

    // Only clear the session on genuine auth token invalidation/expiry,
    // never on unrelated endpoint errors or redirects.
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/forgot-password') ||
      url.includes('/auth/reset-password');

    const isGenuineTokenFailure =
      status === 401 &&
      !isAuthEndpoint &&
      (url.includes('/auth/me') ||
        detail.includes('expired') ||
        detail.includes('invalid authentication token') ||
        detail.includes('account not found'));

    if (isGenuineTokenFailure && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.dispatchEvent(
        new CustomEvent('ce:auth-expired', {
          detail: error.response?.data?.detail || 'Session expired. Please log in again.',
        })
      );
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (err: any, fallback: string = 'An error occurred'): string => {
  if (!err?.response?.data) return err?.message || fallback;
  const detail = err.response.data.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((d: any) => d.msg || d.detail || JSON.stringify(d)).join('; ');
  }
  if (typeof detail === 'object') return JSON.stringify(detail);
  return fallback;
};

export default api;
