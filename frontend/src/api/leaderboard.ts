import api from './client';

export const getLeaderboard = (period: string = 'all') =>
  api.get('/leaderboard/', { params: { period } });
