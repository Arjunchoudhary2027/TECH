export const formatDateTime = (iso, timezone) =>
  new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    ...(timezone ? { timeZone: timezone } : {}),
  });

export const reminderLabel = (min) => {
  if (min === 0) return 'At task time';
  if (min < 60) return `${min} min before`;
  if (min < 1440) return `${min / 60} hour${min === 60 ? '' : 's'} before`;
  return `${min / 1440} day${min === 1440 ? '' : 's'} before`;
};

export const REMINDER_OPTIONS = [0, 5, 10, 15, 30, 60, 120, 1440];

export const isOverdue = (task) => task.status === 'pending' && new Date(task.taskDateTime) < new Date();

export const priorityStyles = {
  High: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  Medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
};
