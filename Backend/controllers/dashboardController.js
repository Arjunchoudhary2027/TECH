import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { dayRange } from '../utils/time.js';

export const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const { start, end } = dayRange(req.user.timezone);

  const pendingFilter = { userId, status: 'pending', taskDateTime: { $gte: now } };
  const [completed, pending, overdue, todayTasks, upcomingTasks, upcomingCount, priorityAgg] = await Promise.all([
    Task.countDocuments({ userId, status: 'completed' }),
    Task.countDocuments(pendingFilter),
    Task.countDocuments({ userId, status: 'pending', taskDateTime: { $lt: now } }),
    Task.find({ userId, taskDateTime: { $gte: start, $lte: end } }).sort({ taskDateTime: 1 }),
    Task.find({ ...pendingFilter, taskDateTime: { $gt: end } }).sort({ taskDateTime: 1 }).limit(5),
    Task.countDocuments({ ...pendingFilter, taskDateTime: { $gt: end } }),
    Task.aggregate([{ $match: { userId } }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
  ]);

  const total = completed + pending + overdue;
  const priority = { Low: 0, Medium: 0, High: 0 };
  priorityAgg.forEach((p) => (priority[p._id] = p.count));

  res.json({
    total,
    completed,
    pending,
    overdue,
    today: todayTasks.length,
    upcoming: upcomingCount,
    completionPercentage: total ? Math.round((completed / total) * 100) : 0,
    priority,
    todayTasks,
    upcomingTasks,
  });
});
