import { validationResult } from 'express-validator';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { createNotification } from '../utils/notificationService.js';

export const conversations = async (req, res, next) => {
  try {
    const uid = req.user._id;
    const all = await Message.find({
      $or: [{ sender: uid }, { receiver: uid }],
    }).sort({ createdAt: -1 });

    const threadMeta = new Map();
    for (const m of all) {
      const otherId = m.sender.equals(uid) ? m.receiver.toString() : m.sender.toString();
      if (!threadMeta.has(otherId)) {
        threadMeta.set(otherId, { lastMessage: m });
      }
    }

    const unreadAgg = await Message.aggregate([
      { $match: { receiver: uid, isRead: false } },
      { $group: { _id: '$sender', count: { $sum: 1 } } },
    ]);
    const unreadBySender = Object.fromEntries(
      unreadAgg.map((r) => [r._id.toString(), r.count])
    );

    const userIds = [...threadMeta.keys()];
    const users = await User.find({ _id: { $in: userIds } }).select('name email profilePic');
    const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    const result = userIds.map((id) => ({
      user: userMap[id],
      lastMessage: threadMeta.get(id).lastMessage,
      unreadCount: unreadBySender[id] || 0,
    }));
    result.sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));
    res.json({ success: true, conversations: result });
  } catch (err) {
    next(err);
  }
};

export const thread = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const me = req.user._id;
    const list = await Message.find({
      $or: [
        { sender: me, receiver: userId },
        { sender: userId, receiver: me },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('sender receiver', 'name email profilePic');
    res.json({ success: true, messages: list });
  } catch (err) {
    next(err);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const io = req.app.get('io');
    const { receiverId, content } = req.body;
    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot message yourself' });
    }
    const receiver = await User.findById(receiverId);
    if (!receiver || receiver.isBlocked) {
      return res.status(404).json({ success: false, message: 'Receiver not found' });
    }
    const msg = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content: String(content).trim(),
    });
    const populated = await msg.populate([
      { path: 'sender', select: 'name email profilePic' },
      { path: 'receiver', select: 'name email profilePic' },
    ]);
    io.to(`user_${receiverId}`).emit('new_message', populated);
    io.to(`user_${req.user._id}`).emit('new_message', populated);
    await createNotification(io, {
      userId: receiverId,
      title: 'New message',
      message: `${req.user.name}: ${String(content).trim().slice(0, 80)}`,
      type: 'message',
      link: `/messages/${req.user._id}`,
    });
    res.status(201).json({ success: true, message: populated });
  } catch (err) {
    next(err);
  }
};

export const markRead = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const { userId } = req.params;
    await Message.updateMany(
      { sender: userId, receiver: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    io.to(`user_${userId}`).emit('read_receipt', { readerId: req.user._id.toString() });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg || !msg.sender.equals(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    await Message.deleteOne({ _id: msg._id });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};

export const unreadCount = async (req, res, next) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user._id,
      isRead: false,
    });
    res.json({ success: true, count });
  } catch (err) {
    next(err);
  }
};
