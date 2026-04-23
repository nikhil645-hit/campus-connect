import api from './axios.js';

export const listEvents = (params) => api.get('/events', { params });
export const getEvent = (id) => api.get(`/events/${id}`);
export const createEvent = (data) => api.post('/events', data);
export const updateEvent = (id, data) => api.put(`/events/${id}`, data);
export const deleteEvent = (id) => api.delete(`/events/${id}`);
export const registerEvent = (id) => api.post(`/events/${id}/register`);
export const unregisterEvent = (id) => api.delete(`/events/${id}/unregister`);
export const listRegistered = () => api.get('/events/registered');
export const listAnnouncements = () => api.get('/events/announcements');
