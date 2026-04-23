import { validationResult } from 'express-validator';
import Deadline from '../models/Deadline.js';

export const listDeadlines = async (req, res, next) => {
  try {
    const list = await Deadline.find({ user: req.user._id }).sort({ dueDate: 1 });
    res.json({ success: true, deadlines: list });
  } catch (err) {
    next(err);
  }
};

export const getDeadline = async (req, res, next) => {
  try {
    const d = await Deadline.findById(req.params.id);
    if (!d || !d.user.equals(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    res.json({ success: true, deadline: d });
  } catch (err) {
    next(err);
  }
};

export const createDeadline = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const d = await Deadline.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json({ success: true, deadline: d });
  } catch (err) {
    next(err);
  }
};

export const updateDeadline = async (req, res, next) => {
  try {
    const d = await Deadline.findById(req.params.id);
    if (!d || !d.user.equals(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const fields = ['subject', 'type', 'dueDate', 'notes', 'isCompleted'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) d[f] = req.body[f];
    });
    await d.save();
    res.json({ success: true, deadline: d });
  } catch (err) {
    next(err);
  }
};

export const deleteDeadline = async (req, res, next) => {
  try {
    const d = await Deadline.findById(req.params.id);
    if (!d || !d.user.equals(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    await Deadline.deleteOne({ _id: d._id });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};

export const completeDeadline = async (req, res, next) => {
  try {
    const d = await Deadline.findById(req.params.id);
    if (!d || !d.user.equals(req.user._id)) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    d.isCompleted = true;
    await d.save();
    res.json({ success: true, deadline: d });
  } catch (err) {
    next(err);
  }
};
