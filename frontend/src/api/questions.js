import api from './client';

export const getQuestions = (params) => api.get('/questions', { params }).then((r) => r.data);
export const getQuestion = (id) => api.get(`/questions/${id}`).then((r) => r.data);
export const createQuestion = (data) => api.post('/questions', data).then((r) => r.data);
export const deleteQuestion = (id) => api.delete(`/questions/${id}`).then((r) => r.data);
export const updateQuestion = (id, data) =>
  api.put(`/questions/${id}`, data).then((r) => r.data);
export const addAnswer = (questionId, data) =>
  api.post(`/questions/${questionId}/answers`, data).then((r) => r.data);
