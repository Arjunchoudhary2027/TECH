import cron from 'node-cron';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { deliverReminder } from '../services/notificationService.js';

const MAX_ATTEMPTS = Number(process.env.REMINDER_MAX_ATTEMPTS || 5);
const LOCK_MS = 2 * 60 * 1000; // how long a claimed task is held by one worker
const STALE_MS = 24 * 60 * 60 * 1000; // do not send reminders for tasks that ended > 24h ago

let running = false;

/**
 * Atomically claims ONE due reminder. findOneAndUpdate is atomic in MongoDB, so even with
 * several server instances only one of them can claim a given task -> no duplicates.
 * Because everything lives in the database, pending reminders survive restarts.
 */
function claimNext() {
  const now = new Date();
  return Task.findOneAndUpdate(
    {
      status: 'pending',
      reminderSent: false,
      reminderFailed: false,
      reminderDateTime: { $lte: now },
      taskDateTime: { $gte: new Date(now.getTime() - STALE_MS) },
      $or: [{ reminderLockedUntil: null }, { reminderLockedUntil: { $lte: now } }],
    },
    { $set: { reminderLockedUntil: new Date(now.getTime() + LOCK_MS) }, $inc: { reminderAttempts: 1 } },
    { sort: { reminderDateTime: 1 }, new: true }
  );
}

async function processTask(task) {
  try {
    const user = await User.findById(task.userId);
    if (!user) {
      await Task.updateOne({ _id: task._id }, { $set: { reminderFailed: true } });
      return;
    }
    await deliverReminder(task, user);
    await Task.updateOne(
      { _id: task._id },
      { $set: { reminderSent: true, reminderSentAt: new Date(), reminderLockedUntil: null } }
    );
    console.log(`[reminder] sent for task ${task._id}`);
  } catch (err) {
    if (task.reminderAttempts >= MAX_ATTEMPTS) {
      await Task.updateOne({ _id: task._id }, { $set: { reminderFailed: true, reminderLockedUntil: null } });
      console.error(`[reminder] giving up on task ${task._id}: ${err.message}`);
    } else {
      const backoffMs = Math.pow(2, task.reminderAttempts) * 15 * 1000; // 30s, 60s, 120s...
      await Task.updateOne(
        { _id: task._id },
        { $set: { reminderLockedUntil: new Date(Date.now() + backoffMs) } }
      );
      console.warn(`[reminder] attempt ${task.reminderAttempts} failed for ${task._id}: ${err.message}`);
    }
  }
}

export async function runReminderCycle() {
  if (running) return; // avoid overlapping cycles in this process
  running = true;
  try {
    let task;
    while ((task = await claimNext())) {
      await processTask(task);
    }
  } catch (err) {
    console.error('[reminder] cycle error', err);
  } finally {
    running = false;
  }
}

export function startReminderJob() {
  runReminderCycle(); // recovery pass right after boot
  cron.schedule('*/30 * * * * *', runReminderCycle); // every 30 seconds
  console.log('Reminder job started');
}
