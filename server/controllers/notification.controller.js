import Notification from '../models/Notification.js';

export const listNotifications = async (req, res, next) => {
  try {
    const list = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, notifications: list });
  } catch (err) {
    next(err);
  }
};

export const markRead = async (req, res, next) => {
  try {
    const n = await Notification.findOne({ _id: req.params.id, user: req.user._id });
    if (!n) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    n.isRead = true;
    await n.save();
    res.json({ success: true, notification: n });
  } catch (err) {
    next(err);
  }
};

export const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    const n = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!n) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const unreadNotificationsCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({ user: req.user._id, isRead: false });
    res.json({ success: true, count });
  } catch (err) {
    next(err);
  }
};
