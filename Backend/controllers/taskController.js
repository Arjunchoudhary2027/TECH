import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { computeSchedule } from '../utils/time.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Builds the UTC schedule + resets all reminder bookkeeping.
function buildSchedule(body, user) {
  const { taskDateTime, reminderDateTime } = computeSchedule({
    taskDate: body.taskDate,
    taskTime: body.taskTime,
    timezone: user.timezone,
    reminderMinutesBefore: body.reminderMinutesBefore,
  });
  return {
    taskDate: body.taskDate,
    taskTime: body.taskTime,
    timezone: user.timezone,
    reminderMinutesBefore: body.reminderMinutesBefore,
    taskDateTime,
    reminderDateTime,
    reminderSent: taskDateTime <= new Date(), // nothing to remind about for tasks already in the past
    reminderSentAt: null,
    reminderAttempts: 0,
    reminderFailed: false,
    reminderLockedUntil: null,
    deliveries: { inApp: false, email: false, push: false },
  };
}

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority } = req.body;
  const task = await Task.create({
    userId: req.user._id,
    title,
    description,
    priority,
    ...buildSchedule(req.body, req.user),
  });
  res.status(201).json(task);
});

export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;
  const now = new Date();
  const filter = { userId: req.user._id };

  if (search) filter.title = { $regex: escapeRegex(String(search)), $options: 'i' };
  if (['Low', 'Medium', 'High'].includes(priority)) filter.priority = priority;
  if (status === 'completed') filter.status = 'completed';
  if (status === 'pending') Object.assign(filter, { status: 'pending', taskDateTime: { $gte: now } });
  if (status === 'overdue') Object.assign(filter, { status: 'pending', taskDateTime: { $lt: now } });

  const tasks = await Task.find(filter).sort({ taskDateTime: 1 });
  res.json(tasks);
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json(task);
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const { title, description, priority, taskDate, taskTime, reminderMinutesBefore } = req.body;
  Object.assign(task, { title, description, priority });

  const scheduleChanged =
    task.taskDate !== taskDate ||
    task.taskTime !== taskTime ||
    task.reminderMinutesBefore !== reminderMinutesBefore;

  // Rescheduling: recompute UTC times and re-arm the reminder.
  if (scheduleChanged) Object.assign(task, buildSchedule(req.body, req.user));

  await task.save();
  res.json(task);
});

export const deleteTask = asyncHandler(async (req, res) => {
  // Reminders live on the task document, so deleting it cancels its reminder.
  const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
});

export const toggleComplete = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const completed = typeof req.body?.completed === 'boolean' ? req.body.completed : task.status !== 'completed';
  if (completed) {
    task.status = 'completed'; // the reminder job only claims 'pending' tasks, so reminders stop
    task.completedAt = new Date();
  } else {
    task.status = 'pending';
    task.completedAt = null;
    if (task.reminderDateTime <= new Date()) task.reminderSent = true; // don't fire a stale reminder
  }
  await task.save();
  res.json(task);
});
