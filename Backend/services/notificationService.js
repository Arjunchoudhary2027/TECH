import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import { sendReminderEmail } from './emailService.js';
import { sendPushToUser } from './pushService.js';
import { emitToUser } from './socket.js';
import { formatInZone } from '../utils/time.js';

const markDelivered = (taskId, channel) =>
  Task.updateOne({ _id: taskId }, { $set: { [`deliveries.${channel}`]: true } });

/**
 * Delivers a reminder through every enabled channel that has not succeeded yet.
 * Per-channel flags are persisted, so a retry never re-sends a channel that already worked.
 * Throws if any channel failed (the job will retry with backoff).
 */
export async function deliverReminder(task, user) {
  const prefs = user.notificationPreferences || {};
  const when = formatInZone(task.taskDateTime, user.timezone);
  const message = `Reminder! Your task '${task.title}' is scheduled for ${when}. Don't forget to complete it!`;
  const errors = [];

  // 1) In-app
  if (!task.deliveries?.inApp) {
    if (prefs.inApp !== false) {
      const doc = await Notification.create({
        userId: user._id,
        taskId: task._id,
        title: task.title,
        message,
        type: 'reminder',
      });
      emitToUser(user._id.toString(), 'notification:new', doc);
    }
    await markDelivered(task._id, 'inApp');
  }

  // 2) Email
  if (!task.deliveries?.email) {
    if (prefs.email !== false) {
      try {
        await sendReminderEmail(user, task, when);
        await markDelivered(task._id, 'email');
      } catch (err) {
        errors.push(`email: ${err.message}`);
      }
    } else {
      await markDelivered(task._id, 'email');
    }
  }

  // 3) Browser push
  if (!task.deliveries?.push) {
    if (prefs.browser !== false) {
      try {
        await sendPushToUser(user, {
          title: `Reminder: ${task.title}`,
          body: `Scheduled for ${when}${task.description ? ` - ${task.description}` : ''}`,
          tag: `task-${task._id}`,
          url: '/notifications',
        });
        await markDelivered(task._id, 'push');
      } catch (err) {
        errors.push(`push: ${err.message}`);
      }
    } else {
      await markDelivered(task._id, 'push');
    }
  }

  if (errors.length) throw new Error(errors.join('; '));
}
