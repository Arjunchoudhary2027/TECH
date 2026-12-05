import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6).max(100),
  timezone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  timezone: z.string().optional(),
  notificationPreferences: z
    .object({
      email: z.boolean().optional(),
      browser: z.boolean().optional(),
      inApp: z.boolean().optional(),
      defaultReminderMinutes: z.coerce.number().int().min(0).max(10080).optional(),
    })
    .optional(),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(100),
});

export const taskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional().default(''),
  taskDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  taskTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm (24h)'),
  reminderMinutesBefore: z.coerce.number().int().min(0).max(10080).default(10),
  priority: z.enum(['Low', 'Medium', 'High']).default('Medium'),
});

export const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
});
