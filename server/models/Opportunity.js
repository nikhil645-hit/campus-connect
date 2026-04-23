import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    domain: { type: String, default: '' },
    stipend: { type: String, default: '' },
    location: { type: String, default: '' },
    applicationDeadline: { type: Date, required: true },
    applyLink: { type: String, default: '' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'closed'],
      default: 'pending',
    },
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    appliedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    rejectionReason: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Opportunity', opportunitySchema);
