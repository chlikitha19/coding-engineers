import api from './client';

export const getBookmarks = () => api.get('/bookmarks/');
export const addBookmark = (problemId: number) => api.post(`/bookmarks/${problemId}`);
export const removeBookmark = (problemId: number) => api.delete(`/bookmarks/${problemId}`);
