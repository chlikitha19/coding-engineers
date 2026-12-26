import api from './client';

export const register = (username: string, email: string, password: string) =>
  api.post('/auth/register', { username, email, password });

export const login = (email: string, password: string) => {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);
  return api.post('/auth/login', formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
};

export const getMe = () => api.get('/auth/me');

export const forgotPassword = (email: string) =>
  api.post('/auth/forgot-password', { email });

export const resetPassword = (token: string, new_password: string) =>
  api.post('/auth/reset-password', { token, new_password });
