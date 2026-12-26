import api from './client';

export const getDailyProblem = () => api.get('/daily/');
