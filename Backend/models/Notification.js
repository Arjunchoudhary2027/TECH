import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  title: { type: String, default: 'Task reminder' },
  message: { type: String, required: true },
  type: { type: String, enum: ['reminder', 'system'], default: 'reminder' },
  isRead: { type: Boolean, default: false },
  sentAt: { type: Date, default: Date.now },
});

notificationSchema.index({ userId: 1, sentAt: -1 });

export default mongoose.model('Notification', notificationSchema);
