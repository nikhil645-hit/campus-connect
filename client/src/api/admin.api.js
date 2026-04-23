import api from './axios.js';

export const dashboard = () => api.get('/admin/dashboard');
export const pendingContent = () => api.get('/admin/pending');
export const approveOpportunity = (id) => api.patch(`/admin/opportunities/${id}/approve`);
export const rejectOpportunity = (id, reason) =>
  api.patch(`/admin/opportunities/${id}/reject`, { reason });
export const approveEvent = (id) => api.patch(`/admin/events/${id}/approve`);
export const rejectEvent = (id, reason) => api.patch(`/admin/events/${id}/reject`, { reason });
export const blockUser = (id) => api.patch(`/admin/users/${id}/block`);
export const unblockUser = (id) => api.patch(`/admin/users/${id}/unblock`);
export const createNotice = (formData) =>
  api.post('/admin/notices', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const listNotices = () => api.get('/admin/notices');
