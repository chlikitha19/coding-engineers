import api from './client';

export const getStudyPlans = () => api.get('/study-plans/');

export const generateStudyPlan = (data: {
  title?: string;
  goal?: string;
  target_topics?: number[];
  difficulty_preference?: string;
  weeks?: number;
  daily_minutes?: number;
}) => api.post('/study-plans/generate', data);

export const getStudyPlan = (id: number) => api.get(`/study-plans/${id}`);

export const updateStudyPlan = (
  id: number,
  data: { title?: string; description?: string; status?: string }
) => api.put(`/study-plans/${id}`, data);

export const deleteStudyPlan = (id: number) => api.delete(`/study-plans/${id}`);

export const completeTask = (planId: number, taskId: number) =>
  api.put(`/study-plans/${planId}/tasks/${taskId}/complete`);
