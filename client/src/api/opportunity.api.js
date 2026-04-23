import api from './axios.js';

export const listOpportunities = (params) => api.get('/opportunities', { params });
export const getOpportunity = (id) => api.get(`/opportunities/${id}`);
export const createOpportunity = (data) => api.post('/opportunities', data);
export const updateOpportunity = (id, data) => api.put(`/opportunities/${id}`, data);
export const deleteOpportunity = (id) => api.delete(`/opportunities/${id}`);
export const toggleSave = (id) => api.post(`/opportunities/${id}/save`);
export const markApplied = (id) => api.post(`/opportunities/${id}/apply`);
export const listSaved = () => api.get('/opportunities/saved');
export const listApplied = () => api.get('/opportunities/applied');
