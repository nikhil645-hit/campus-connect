import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Opportunity from '../models/Opportunity.js';
import Event from '../models/Event.js';
import Notice from '../models/Notice.js';
import { createNotification, broadcastToStudents } from '../utils/notificationService.js';
import { publicUploadPath } from '../utils/upload.js';

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfToday = () => {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
};

export const dashboard = async (req, res, next) => {
  try {
    const todayStart = startOfToday();
    const todayEnd = endOfToday();
    const [userCount, pendingOpp, pendingEv, eventsToday, activeOpp] = await Promise.all([
      User.countDocuments(),
      Opportunity.countDocuments({ status: 'pending' }),
      Event.countDocuments({ approvalStatus: 'pending' }),
      Event.countDocuments({
        approvalStatus: 'approved',
        date: { $gte: todayStart, $lte: todayEnd },
      }),
      Opportunity.countDocuments({ status: 'approved' }),
    ]);
    res.json({
      success: true,
      stats: {
        userCount,
        pendingApprovals: pendingOpp + pendingEv,
        pendingOpportunities: pendingOpp,
        pendingEvents: pendingEv,
        eventsToday,
        activeOpportunities: activeOpp,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const pendingContent = async (req, res, next) => {
  try {
    const opportunities = await Opportunity.find({ status: 'pending' })
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });
    const events = await Event.find({ approvalStatus: 'pending' })
      .populate('postedBy organizer', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, opportunities, events });
  } catch (err) {
    next(err);
  }
};

export const approveOpportunity = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const opp = await Opportunity.findById(req.params.id).populate('postedBy', 'name email');
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    opp.status = 'approved';
    opp.rejectionReason = '';
    await opp.save();
    const students = await User.find({ role: 'student', isBlocked: false }).select('_id');
    await Promise.all(
      students.map((s) =>
        createNotification(io, {
          userId: s._id.toString(),
          title: 'New opportunity',
          message: `"${opp.title}" at ${opp.company} is now live.`,
          type: 'opportunity',
          link: `/opportunities/${opp._id}`,
        })
      )
    );
    await broadcastToStudents(io, 'new_opportunity', opp);
    if (opp.postedBy) {
      await createNotification(io, {
        userId: opp.postedBy._id.toString(),
        title: 'Opportunity approved',
        message: `Your posting "${opp.title}" was approved.`,
        type: 'system',
        link: `/opportunities/${opp._id}`,
      });
    }
    res.json({ success: true, opportunity: opp });
  } catch (err) {
    next(err);
  }
};

export const rejectOpportunity = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const { reason } = req.body;
    const opp = await Opportunity.findById(req.params.id).populate('postedBy', 'name email');
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    opp.status = 'rejected';
    opp.rejectionReason = reason || 'No reason provided';
    await opp.save();
    if (opp.postedBy) {
      await createNotification(io, {
        userId: opp.postedBy._id.toString(),
        title: 'Opportunity rejected',
        message: `"${opp.title}" was rejected. Reason: ${opp.rejectionReason}`,
        type: 'system',
        link: `/opportunities`,
      });
    }
    res.json({ success: true, opportunity: opp });
  } catch (err) {
    next(err);
  }
};

export const approveEvent = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const ev = await Event.findById(req.params.id).populate('postedBy', 'name email');
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    ev.approvalStatus = 'approved';
    ev.rejectionReason = '';
    await ev.save();
    const students = await User.find({ role: 'student', isBlocked: false }).select('_id');
    await Promise.all(
      students.map((s) =>
        createNotification(io, {
          userId: s._id.toString(),
          title: 'New campus event',
          message: `"${ev.title}" — check it out.`,
          type: 'event',
          link: `/events/${ev._id}`,
        })
      )
    );
    await broadcastToStudents(io, 'new_event', ev);
    if (ev.postedBy) {
      await createNotification(io, {
        userId: ev.postedBy._id.toString(),
        title: 'Event approved',
        message: `Your event "${ev.title}" was approved.`,
        type: 'system',
        link: `/events/${ev._id}`,
      });
    }
    res.json({ success: true, event: ev });
  } catch (err) {
    next(err);
  }
};

export const rejectEvent = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const { reason } = req.body;
    const ev = await Event.findById(req.params.id).populate('postedBy', 'name email');
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    ev.approvalStatus = 'rejected';
    ev.rejectionReason = reason || 'No reason provided';
    await ev.save();
    if (ev.postedBy) {
      await createNotification(io, {
        userId: ev.postedBy._id.toString(),
        title: 'Event rejected',
        message: `"${ev.title}" was rejected. Reason: ${ev.rejectionReason}`,
        type: 'system',
        link: `/events`,
      });
    }
    res.json({ success: true, event: ev });
  } catch (err) {
    next(err);
  }
};

export const blockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    user.isBlocked = true;
    await user.save();
    res.json({ success: true, user: user.toJSON() });
  } catch (err) {
    next(err);
  }
};

export const unblockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    user.isBlocked = false;
    await user.save();
    res.json({ success: true, user: user.toJSON() });
  } catch (err) {
    next(err);
  }
};

export const createNotice = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    let fileUrl = '';
    if (req.file) {
      fileUrl = publicUploadPath('notices', req.file.filename);
    }
    const notice = await Notice.create({
      title: req.body.title,
      body: req.body.body || '',
      fileUrl,
      postedBy: req.user._id,
    });
    const populated = await notice.populate('postedBy', 'name email');
    const io = req.app.get('io');
    const students = await User.find({ role: 'student', isBlocked: false }).select('_id');
    await Promise.all(
      students.map((s) =>
        createNotification(io, {
          userId: s._id.toString(),
          title: 'Official notice',
          message: populated.title,
          type: 'system',
          link: '/events',
        })
      )
    );
    res.status(201).json({ success: true, notice: populated });
  } catch (err) {
    next(err);
  }
};

export const listNotices = async (req, res, next) => {
  try {
    const list = await Notice.find().populate('postedBy', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, notices: list });
  } catch (err) {
    next(err);
  }
};
