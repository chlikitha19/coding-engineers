import api from './client';

export const getAIStatus = () => api.get('/ai/status');

export const getHint = (problem_id: number, hint_level: number) =>
  api.post('/ai/hint', { problem_id, hint_level });

export const getExplanation = (problem_id: number) =>
  api.post('/ai/explain', { problem_id });

export const getCodeReview = (code: string, language: string, problem_id?: number) =>
  api.post('/ai/review', { code, language, problem_id });

export const chatWithAI = (
  message: string,
  options?: { problem_id?: number; code?: string; language?: string }
) =>
  api.post('/ai/chat', {
    message,
    problem_id: options?.problem_id,
    code: options?.code,
    language: options?.language,
  });
