import mongoose from 'mongoose';

const deadlineSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['assignment', 'exam', 'project', 'other'],
      default: 'other',
    },
    dueDate: { type: Date, required: true },
    notes: { type: String, default: '' },
    isCompleted: { type: Boolean, default: false },
    reminderSent24h: { type: Boolean, default: false },
    reminderSent1h: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Deadline', deadlineSchema);
