import api from './client';

export const getAvailableLanguages = () => api.get('/submissions/languages');

export const runCode = (problem_id: number, language: string, code: string, test_input?: string) =>
  api.post('/submissions/run', { problem_id, language, code, test_input });

export const submitCode = (problem_id: number, language: string, code: string) =>
  api.post('/submissions/submit', { problem_id, language, code });

export const getSubmissions = (problem_id?: number, page = 1) =>
  api.get('/submissions/', { params: { problem_id, page } });

export const getSubmission = (id: number) => api.get(`/submissions/${id}`);
