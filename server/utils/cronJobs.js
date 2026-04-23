import cron from 'node-cron';
import Deadline from '../models/Deadline.js';
import Event from '../models/Event.js';
import Opportunity from '../models/Opportunity.js';
import { createNotification, emitDeadlineReminder } from './notificationService.js';
import { sendEmail } from './sendEmail.js';

const MS_HOUR = 60 * 60 * 1000;
const MS_DAY = 24 * MS_HOUR;

export const startCronJobs = (io) => {
  cron.schedule('*/15 * * * *', async () => {
    try {
      const now = Date.now();
      const deadlines = await Deadline.find({
        isCompleted: false,
        dueDate: { $gt: new Date(now) },
      }).populate('user', 'name email');

      for (const d of deadlines) {
        const due = new Date(d.dueDate).getTime();
        const msLeft = due - now;
        const userId = d.user._id.toString();
        const userEmail = d.user.email;

        if (msLeft <= MS_DAY && msLeft > 0 && !d.reminderSent24h) {
          await createNotification(io, {
            userId,
            title: 'Deadline in 24 hours',
            message: `"${d.subject}" is due within 24 hours.`,
            type: 'deadline',
            link: '/deadlines',
          });
          await sendEmail({
            to: userEmail,
            subject: 'CampusConnect: Deadline reminder (24h)',
            text: `Hi ${d.user.name},\n\nYour deadline "${d.subject}" is due within 24 hours.\n\n— CampusConnect`,
          });
          d.reminderSent24h = true;
          await d.save();
          emitDeadlineReminder(io, userId, {
            deadlineId: d._id,
            subject: d.subject,
            window: '24h',
            dueDate: d.dueDate,
          });
        }

        if (msLeft <= MS_HOUR && msLeft > 0 && !d.reminderSent1h) {
          await createNotification(io, {
            userId,
            title: 'Deadline in 1 hour',
            message: `"${d.subject}" is due within 1 hour.`,
            type: 'deadline',
            link: '/deadlines',
          });
          await sendEmail({
            to: userEmail,
            subject: 'CampusConnect: Deadline reminder (1h)',
            text: `Hi ${d.user.name},\n\nYour deadline "${d.subject}" is due within 1 hour.\n\n— CampusConnect`,
          });
          d.reminderSent1h = true;
          await d.save();
          emitDeadlineReminder(io, userId, {
            deadlineId: d._id,
            subject: d.subject,
            window: '1h',
            dueDate: d.dueDate,
          });
        }
      }
    } catch (err) {
      console.error('Cron deadline reminders error:', err.message);
    }
  });

  cron.schedule('0 0 * * *', async () => {
    try {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      await Event.updateMany(
        { status: 'upcoming', date: { $lt: startOfToday } },
        { $set: { status: 'past' } }
      );
    } catch (err) {
      console.error('Cron events past status error:', err.message);
    }
  });

  cron.schedule('0 0 * * *', async () => {
    try {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      await Opportunity.updateMany(
        {
          status: 'approved',
          applicationDeadline: { $lt: startOfToday },
        },
        { $set: { status: 'closed' } }
      );
    } catch (err) {
      console.error('Cron opportunities closed error:', err.message);
    }
  });

  console.log('Cron jobs scheduled');
};
