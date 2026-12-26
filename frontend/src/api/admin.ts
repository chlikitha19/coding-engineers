import api from './client';

export const getAdminStats = () => api.get('/admin/stats');
export const getAdminUsers = (page = 1) => api.get('/admin/users', { params: { page } });
export const updateUserRole = (id: number, role: string) => api.put(`/admin/users/${id}/role`, { role });
export const getAdminProblems = () => api.get('/admin/problems');
export const createProblem = (data: any) => api.post('/admin/problems', data);
export const updateProblem = (id: number, data: any) => api.put(`/admin/problems/${id}`, data);
export const deleteProblem = (id: number) => api.delete(`/admin/problems/${id}`);
export const getProblemTestCases = (problemId: number) => api.get(`/admin/problems/${problemId}/test-cases`);
export const addTestCase = (problemId: number, data: any) => api.post(`/admin/problems/${problemId}/test-cases`, data);
export const deleteTestCase = (id: number) => api.delete(`/admin/test-cases/${id}`);
export const setDailyProblem = (problem_id: number, date: string) =>
  api.post('/admin/daily-problem', { problem_id, date });
export const getAdminSubmissions = (page = 1) => api.get('/admin/submissions', { params: { page } });
export const createTopic = (data: any) => api.post('/admin/topics', data);
export const updateTopic = (id: number, data: any) => api.put(`/admin/topics/${id}`, data);
export const deleteTopic = (id: number) => api.delete(`/admin/topics/${id}`);
export const getScoringConfig = () => api.get('/admin/scoring');
export const updateScoringConfig = (data: any) => api.put('/admin/scoring', data);
