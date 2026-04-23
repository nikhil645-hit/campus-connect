import Notification from '../models/Notification.js';
import User from '../models/User.js';

export const userRoom = (userId) => `user_${userId}`;

export const createNotification = async (io, { userId, title, message, type, link }) => {
  const doc = await Notification.create({
    user: userId,
    title,
    message,
    type: type || 'system',
    link: link || '',
  });
  const populated = await doc.populate('user', 'name email');
  if (io) {
    io.to(userRoom(userId)).emit('new_notification', populated);
  }
  return populated;
};

export const emitDeadlineReminder = (io, userId, payload) => {
  if (io) {
    io.to(userRoom(userId)).emit('deadline_reminder', payload);
  }
};

export const broadcastToStudents = async (io, eventName, payload) => {
  if (!io) return;
  const students = await User.find({ role: 'student', isBlocked: false }).select('_id');
  students.forEach((s) => {
    io.to(userRoom(s._id.toString())).emit(eventName, payload);
  });
};
