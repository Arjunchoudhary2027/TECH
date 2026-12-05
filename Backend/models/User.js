import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    timezone: { type: String, default: 'UTC' },
    notificationPreferences: {
      email: { type: Boolean, default: true },
      browser: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true },
      defaultReminderMinutes: { type: Number, default: 10 },
    },
    pushSubscriptions: [
      {
        endpoint: { type: String, required: true },
        keys: { p256dh: String, auth: String },
      },
    ],
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.pushSubscriptions;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('User', userSchema);
