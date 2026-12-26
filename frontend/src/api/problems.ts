import api from './client';
import { ProblemFilters } from '../types';

export const getProblems = (filters: ProblemFilters = {}) =>
  api.get('/problems/', { params: filters });

export const getProblem = (slug: string) =>
  api.get(`/problems/${slug}`);

export const getTopics = () => api.get('/topics/');

export const getTopic = (slug: string) => api.get(`/topics/${slug}`);
