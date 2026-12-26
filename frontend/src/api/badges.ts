import api from './client';

export const getBadges = () => api.get('/badges/');
export const getUserBadges = (userId: number) => api.get(`/badges/user/${userId}`);
