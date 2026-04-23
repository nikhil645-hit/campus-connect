import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { validationResult } from 'express-validator';
import User from '../models/User.js';
import { sendEmail } from '../utils/sendEmail.js';
import { emailMatchFilter } from '../utils/emailQuery.js';

const devLoginHint = (hint) =>
  process.env.NODE_ENV === 'development' ? { hint } : {};

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const { name, password, role, branch, year } = req.body;
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    const user = await User.create({
      name,
      email,
      password,
      role: role === 'admin' ? 'admin' : 'student',
      branch: branch || '',
      year: year || '',
    });
    const token = signToken(user._id);
    const safe = user.toJSON();
    res.status(201).json({ success: true, token, user: safe });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const { password } = req.body;
    const emailFilter = emailMatchFilter(req.body.email);
    if (!emailFilter) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }
    const user = await User.findOne({ email: emailFilter }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        ...devLoginHint(
          'No user with this email. From the campusconnect folder run npm run seed (with MongoDB running), then use the email/password printed in the terminal.'
        ),
      });
    }
    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Account suspended' });
    }
    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        ...devLoginHint(
          'Wrong password. Use the exact password from npm run seed output (see README test accounts).'
        ),
      });
    }
    const token = signToken(user._id);
    const safe = user.toJSON();
    res.json({ success: true, token, user: safe });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    res.json({ success: true, message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const emailFilter = emailMatchFilter(req.body.email);
    if (!emailFilter) {
      return res.status(400).json({ success: false, message: 'Email required' });
    }
    const user = await User.findOne({ email: emailFilter });
    if (!user) {
      return res.json({
        success: true,
        message: 'If that email exists, a reset link has been sent',
      });
    }
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const link = `${clientUrl}/reset-password/${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: 'CampusConnect password reset',
      text: `Reset your password using this link (valid 1 hour):\n${link}`,
      html: `<p>Reset your password using this link (valid 1 hour):</p><p><a href="${link}">${link}</a></p>`,
    });
    res.json({ success: true, message: 'If that email exists, a reset link has been sent' });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const { token, password } = req.body;
    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashed,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+password +passwordResetToken +passwordResetExpires');
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token' });
    }
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user: user.toJSON() });
  } catch (err) {
    next(err);
  }
};
