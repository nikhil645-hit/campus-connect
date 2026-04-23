import { validationResult } from 'express-validator';
import Event from '../models/Event.js';
import Notice from '../models/Notice.js';
import { createNotification } from '../utils/notificationService.js';

const listFilter = (req) => {
  const filter = {};
  if (req.user.role === 'admin' && req.query.approvalStatus) {
    filter.approvalStatus = req.query.approvalStatus;
  } else {
    filter.approvalStatus = 'approved';
  }
  if (req.query.type) filter.type = req.query.type;
  if (req.query.status) filter.status = req.query.status;
  return filter;
};

export const listEvents = async (req, res, next) => {
  try {
    const filter = listFilter(req);
    const list = await Event.find(filter)
      .populate('postedBy organizer', 'name email')
      .sort({ date: 1 });
    res.json({ success: true, events: list });
  } catch (err) {
    next(err);
  }
};

export const getEvent = async (req, res, next) => {
  try {
    const ev = await Event.findById(req.params.id).populate(
      'postedBy organizer registeredUsers',
      'name email profilePic'
    );
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const uid = req.user._id.toString();
    const allowed =
      ev.approvalStatus === 'approved' ||
      req.user.role === 'admin' ||
      ev.postedBy._id.toString() === uid;
    if (!allowed) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    res.json({ success: true, event: ev });
  } catch (err) {
    next(err);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const ev = await Event.create({
      ...req.body,
      organizer: req.user._id,
      postedBy: req.user._id,
      approvalStatus: 'pending',
      status: 'upcoming',
    });
    const populated = await ev.populate('postedBy organizer', 'name email');
    res.status(201).json({ success: true, event: populated });
  } catch (err) {
    next(err);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const fields = ['title', 'description', 'type', 'date', 'time', 'venue', 'capacity', 'status'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) ev[f] = req.body[f];
    });
    await ev.save();
    res.json({ success: true, event: ev });
  } catch (err) {
    next(err);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};

export const registerEvent = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const ev = await Event.findById(req.params.id);
    if (!ev || ev.approvalStatus !== 'approved') {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    if (ev.status !== 'upcoming') {
      return res.status(400).json({ success: false, message: 'Registration closed' });
    }
    const uid = req.user._id;
    if (ev.registeredUsers.some((id) => id.equals(uid))) {
      return res.json({ success: true, event: ev, already: true });
    }
    if (ev.registeredUsers.length >= ev.capacity) {
      return res.status(400).json({ success: false, message: 'Event is full' });
    }
    ev.registeredUsers.push(uid);
    await ev.save();
    const populated = await ev.populate('registeredUsers', 'name email');
    await createNotification(io, {
      userId: uid.toString(),
      title: 'Event registration',
      message: `You registered for "${ev.title}".`,
      type: 'event',
      link: `/events/${ev._id}`,
    });
    res.json({ success: true, event: populated });
  } catch (err) {
    next(err);
  }
};

export const unregisterEvent = async (req, res, next) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const uid = req.user._id;
    ev.registeredUsers = ev.registeredUsers.filter((id) => !id.equals(uid));
    await ev.save();
    res.json({ success: true, event: ev });
  } catch (err) {
    next(err);
  }
};

export const listRegistered = async (req, res, next) => {
  try {
    const list = await Event.find({
      registeredUsers: req.user._id,
      approvalStatus: 'approved',
    })
      .populate('organizer', 'name email')
      .sort({ date: 1 });
    res.json({ success: true, events: list });
  } catch (err) {
    next(err);
  }
};

export const listAnnouncements = async (req, res, next) => {
  try {
    const list = await Notice.find().populate('postedBy', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, notices: list });
  } catch (err) {
    next(err);
  }
};
