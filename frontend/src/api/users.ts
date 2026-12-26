import api from './client';

export const getDashboard = () => api.get('/users/dashboard');
export const getProfile = (username: string) => api.get(`/users/profile/${username}`);
export const updateProfile = (data: { username?: string; bio?: string; avatar_url?: string }) =>
  api.put('/users/profile', data);
