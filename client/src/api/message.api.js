import api from './axios.js';

export const conversations = () => api.get('/messages/conversations');
export const thread = (userId) => api.get(`/messages/thread/${userId}`);
export const sendMessage = (data) => api.post('/messages/send', data);
export const markRead = (userId) => api.patch(`/messages/read/${userId}`);
export const deleteMessage = (id) => api.delete(`/messages/${id}`);
export const unreadCount = () => api.get('/messages/unread-count');
