import api from './client';

export const getExperts = () => api.get('/consultations/experts').then((r) => r.data);
export const getChatHistory = (expertId) =>
  api.get(`/consultations/history/${expertId}`).then((r) => r.data);
