import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 1000 },
    taskDate: { type: String, required: true }, // YYYY-MM-DD (user's wall-clock date)
    taskTime: { type: String, required: true }, // HH:mm (user's wall-clock time)
    timezone: { type: String, default: 'UTC' },
    taskDateTime: { type: Date, required: true }, // UTC instant
    reminderMinutesBefore: { type: Number, default: 10 },
    reminderDateTime: { type: Date, required: true }, // UTC instant
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
    completedAt: Date,

    // Reminder bookkeeping (prevents duplicates, enables retries)
    reminderSent: { type: Boolean, default: false },
    reminderSentAt: Date,
    reminderAttempts: { type: Number, default: 0 },
    reminderLockedUntil: { type: Date, default: null },
    reminderFailed: { type: Boolean, default: false },
    deliveries: {
      inApp: { type: Boolean, default: false },
      email: { type: Boolean, default: false },
      push: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

taskSchema.index({ status: 1, reminderSent: 1, reminderFailed: 1, reminderDateTime: 1 });
taskSchema.index({ userId: 1, taskDateTime: 1 });

export default mongoose.model('Task', taskSchema);
