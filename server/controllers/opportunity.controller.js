import { validationResult } from 'express-validator';
import Opportunity from '../models/Opportunity.js';

const buildListFilter = (req) => {
  const { domain, deadlineBefore, deadlineAfter, search } = req.query;
  const parts = [];
  if (req.user.role === 'admin' && req.query.status) {
    parts.push({ status: req.query.status });
  } else {
    parts.push({ status: 'approved' });
  }
  if (domain) parts.push({ domain });
  const deadline = {};
  if (deadlineBefore) deadline.$lte = new Date(deadlineBefore);
  if (deadlineAfter) deadline.$gte = new Date(deadlineAfter);
  if (Object.keys(deadline).length) parts.push({ applicationDeadline: deadline });
  if (search) {
    const re = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    parts.push({ $or: [{ title: re }, { company: re }] });
  }
  return parts.length === 1 ? parts[0] : { $and: parts };
};

export const listOpportunities = async (req, res, next) => {
  try {
    const filter = buildListFilter(req);
    let sort = { createdAt: -1 };
    const sortKey = req.query.sort;
    if (sortKey === 'deadline') sort = { applicationDeadline: 1 };
    if (sortKey === 'stipend') sort = { stipend: 1 };
    const list = await Opportunity.find(filter)
      .populate('postedBy', 'name email')
      .sort(sort);
    res.json({ success: true, opportunities: list });
  } catch (err) {
    next(err);
  }
};

export const getOpportunity = async (req, res, next) => {
  try {
    const opp = await Opportunity.findById(req.params.id).populate('postedBy', 'name email');
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const uid = req.user._id.toString();
    const allowed =
      opp.status === 'approved' ||
      req.user.role === 'admin' ||
      (opp.postedBy && opp.postedBy._id.toString() === uid);
    if (!allowed) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    res.json({ success: true, opportunity: opp });
  } catch (err) {
    next(err);
  }
};

export const createOpportunity = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    const body = req.body;
    const opp = await Opportunity.create({
      ...body,
      postedBy: req.user._id,
      status: 'pending',
    });
    const populated = await opp.populate('postedBy', 'name email');
    res.status(201).json({ success: true, opportunity: populated });
  } catch (err) {
    next(err);
  }
};

export const updateOpportunity = async (req, res, next) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const fields = [
      'title',
      'company',
      'description',
      'domain',
      'stipend',
      'location',
      'applicationDeadline',
      'applyLink',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) opp[f] = req.body[f];
    });
    await opp.save();
    res.json({ success: true, opportunity: opp });
  } catch (err) {
    next(err);
  }
};

export const deleteOpportunity = async (req, res, next) => {
  try {
    await Opportunity.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};

export const toggleSave = async (req, res, next) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp || opp.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const uid = req.user._id;
    const idx = opp.savedBy.findIndex((id) => id.equals(uid));
    if (idx >= 0) opp.savedBy.splice(idx, 1);
    else opp.savedBy.push(uid);
    await opp.save();
    res.json({ success: true, opportunity: opp, saved: idx < 0 });
  } catch (err) {
    next(err);
  }
};

export const markApplied = async (req, res, next) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp || opp.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const uid = req.user._id;
    if (!opp.appliedBy.some((id) => id.equals(uid))) {
      opp.appliedBy.push(uid);
      await opp.save();
    }
    res.json({ success: true, opportunity: opp });
  } catch (err) {
    next(err);
  }
};

export const listSaved = async (req, res, next) => {
  try {
    const list = await Opportunity.find({
      savedBy: req.user._id,
      status: 'approved',
    })
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, opportunities: list });
  } catch (err) {
    next(err);
  }
};

export const listApplied = async (req, res, next) => {
  try {
    const list = await Opportunity.find({
      appliedBy: req.user._id,
      status: 'approved',
    })
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, opportunities: list });
  } catch (err) {
    next(err);
  }
};
