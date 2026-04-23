import api from './axios.js';

export const listUsers = () => api.get('/users');
export const getUser = (id) => api.get(`/users/${id}`);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const searchUsers = (q) => api.get('/users/search', { params: { q } });
export const uploadAvatar = (file) => {
  const fd = new FormData();
  fd.append('profilePic', file);
  return api.post('/users/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const changePassword = (data) => api.post('/users/change-password', data);
