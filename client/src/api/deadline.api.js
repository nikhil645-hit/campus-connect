import api from './axios.js';

export const listDeadlines = () => api.get('/deadlines');
export const getDeadline = (id) => api.get(`/deadlines/${id}`);
export const createDeadline = (data) => api.post('/deadlines', data);
export const updateDeadline = (id, data) => api.put(`/deadlines/${id}`, data);
export const deleteDeadline = (id) => api.delete(`/deadlines/${id}`);
export const completeDeadline = (id) => api.patch(`/deadlines/${id}/complete`);
