import { DateTime } from 'luxon';

export function isValidZone(zone) {
  return typeof zone === 'string' && DateTime.local().setZone(zone).isValid;
}

// Converts the user's wall-clock date/time (in their timezone) into UTC instants.
export function computeSchedule({ taskDate, taskTime, timezone, reminderMinutesBefore }) {
  const dt = DateTime.fromISO(`${taskDate}T${taskTime}`, { zone: timezone || 'UTC' });
  if (!dt.isValid) {
    throw Object.assign(new Error('Invalid date, time or timezone'), { status: 400 });
  }
  const taskDateTime = dt.toUTC().toJSDate();
  const reminderDateTime = new Date(taskDateTime.getTime() - reminderMinutesBefore * 60000);
  return { taskDateTime, reminderDateTime };
}

export function dayRange(timezone) {
  const now = DateTime.now().setZone(isValidZone(timezone) ? timezone : 'UTC');
  return { start: now.startOf('day').toJSDate(), end: now.endOf('day').toJSDate() };
}

export function formatInZone(date, timezone) {
  return DateTime.fromJSDate(new Date(date))
    .setZone(isValidZone(timezone) ? timezone : 'UTC')
    .toFormat('dd LLL yyyy, hh:mm a');
}
