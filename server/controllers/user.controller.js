import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Deadline from '../models/Deadline.js';
import Event from '../models/Event.js';
import OpportunityModel from '../models/Opportunity.js';

export const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users: users.map((u) => u.toJSON()) });
  } catch (err) {
    next(err);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const isSelf = req.user._id.toString() === req.params.id;
    const isAdmin = req.user.role === 'admin';
    if (user.isBlocked && !isAdmin && !isSelf) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const stats = await buildStats(req.params.id);
    res.json({ success: true, user: user.toJSON(), stats });
  } catch (err) {
    next(err);
  }
};

async function buildStats(userId) {
  const [deadlinesCount, registeredEvents, savedOpportunities] = await Promise.all([
    Deadline.countDocuments({ user: userId }),
    Event.countDocuments({ registeredUsers: userId }),
    OpportunityModel.countDocuments({ savedBy: userId }),
  ]);
  return { deadlinesCount, registeredEvents, savedOpportunities };
}

export const updateUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const { id } = req.params;
    if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const { name, bio, branch, year } = req.body;
    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (branch !== undefined) user.branch = branch;
    if (year !== undefined) user.year = year;
    await user.save();
    res.json({ success: true, user: user.toJSON() });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    await User.deleteOne({ _id: req.params.id });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

export const searchUsers = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      return res.json({ success: true, users: [] });
    }
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const users = await User.find({
      $or: [{ name: regex }, { email: regex }],
      isBlocked: false,
      _id: { $ne: req.user._id },
    })
      .limit(20)
      .select('name email profilePic role branch year');
    res.json({ success: true, users: users.map((u) => u.toJSON()) });
  } catch (err) {
    next(err);
  }
};

export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const rel = `/uploads/profiles/${req.file.filename}`;
    req.user.profilePic = rel;
    await req.user.save();
    res.json({ success: true, user: req.user.toJSON() });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const ok = await user.comparePassword(currentPassword);
    if (!ok) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed' });
  } catch (err) {
    next(err);
  }
};
