import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Message from '../models/Message.js';
import { createNotification, userRoom } from './notificationService.js';

export const onlineUsers = new Map();

const verifySocketToken = async (token) => {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.isBlocked) return null;
    return user;
  } catch {
    return null;
  }
};

export const initSocket = (io) => {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    const user = await verifySocketToken(token);
    if (!user) {
      return next(new Error('Unauthorized'));
    }
    socket.userId = user._id.toString();
    socket.user = user;
    next();
  });

  io.on('connection', (socket) => {
    const uid = socket.userId;
    onlineUsers.set(socket.id, uid);

    socket.on('join_room', () => {
      socket.join(userRoom(uid));
    });

    socket.on('send_message', async (payload, cb) => {
      try {
        const { receiverId, content } = payload || {};
        if (!receiverId || !content || !String(content).trim()) {
          if (typeof cb === 'function') cb({ success: false, message: 'Invalid payload' });
          return;
        }
        if (receiverId === uid) {
          if (typeof cb === 'function') cb({ success: false, message: 'Cannot message yourself' });
          return;
        }
        const receiver = await User.findById(receiverId);
        if (!receiver || receiver.isBlocked) {
          if (typeof cb === 'function') cb({ success: false, message: 'Receiver not available' });
          return;
        }
        const msg = await Message.create({
          sender: uid,
          receiver: receiverId,
          content: String(content).trim(),
          isDelivered: false,
          isRead: false,
        });
        const populated = await msg.populate([
          { path: 'sender', select: 'name email profilePic' },
          { path: 'receiver', select: 'name email profilePic' },
        ]);
        io.to(userRoom(receiverId)).emit('new_message', populated);
        io.to(userRoom(uid)).emit('new_message', populated);
        await createNotification(io, {
          userId: receiverId,
          title: 'New message',
          message: `${socket.user.name}: ${String(content).trim().slice(0, 80)}`,
          type: 'message',
          link: `/messages/${uid}`,
        });
        if (typeof cb === 'function') cb({ success: true, message: populated });
      } catch (err) {
        console.error('send_message socket error:', err);
        if (typeof cb === 'function') cb({ success: false, message: err.message });
      }
    });

    socket.on('message_delivered', async (payload) => {
      try {
        const { messageId } = payload || {};
        if (!messageId) return;
        const m = await Message.findById(messageId);
        if (!m) return;
        if (m.receiver.toString() !== uid) return;
        m.isDelivered = true;
        await m.save();
        io.to(userRoom(m.sender.toString())).emit('delivery_ack', { messageId });
      } catch (err) {
        console.error('message_delivered error:', err);
      }
    });

    socket.on('message_read', async (payload) => {
      try {
        const { otherUserId } = payload || {};
        if (!otherUserId) return;
        await Message.updateMany(
          { sender: otherUserId, receiver: uid, isRead: false },
          { $set: { isRead: true } }
        );
        io.to(userRoom(otherUserId)).emit('read_receipt', { readerId: uid });
      } catch (err) {
        console.error('message_read error:', err);
      }
    });

    socket.on('typing', (payload) => {
      const { receiverId } = payload || {};
      if (!receiverId) return;
      socket.to(userRoom(receiverId)).emit('typing', { userId: uid, name: socket.user.name });
    });

    socket.on('stop_typing', (payload) => {
      const { receiverId } = payload || {};
      if (!receiverId) return;
      socket.to(userRoom(receiverId)).emit('stop_typing', { userId: uid });
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(socket.id);
    });
  });
};
