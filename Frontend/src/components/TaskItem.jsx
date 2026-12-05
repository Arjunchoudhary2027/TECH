import { Link } from 'react-router-dom';
import { Bell, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { formatDateTime, isOverdue, priorityStyles, reminderLabel } from '../utils/format';

export default function TaskItem({ task, timezone, onToggle, onDelete }) {
  const done = task.status === 'completed';
  const overdue = isOverdue(task);

  return (
    <div className="card flex items-start gap-3 !p-4">
      <button
        onClick={() => onToggle(task)}
        className="mt-0.5 text-indigo-600"
        aria-label={done ? 'Mark as pending' : 'Mark as completed'}
      >
        {done ? <CheckCircle2 /> : <Circle />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`font-semibold ${done ? 'text-slate-400 line-through' : ''}`}>{task.title}</h3>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityStyles[task.priority]}`}>
            {task.priority}
          </span>
          {overdue && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-medium text-white">Overdue</span>
          )}
        </div>
        {task.description && (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{task.description}</p>
        )}
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>{formatDateTime(task.taskDateTime, timezone)}</span>
          <span className="inline-flex items-center gap-1">
            <Bell size={12} /> {reminderLabel(task.reminderMinutesBefore)}
            {task.reminderSent && ' · sent'}
          </span>
        </p>
      </div>

      <div className="flex gap-1">
        <Link to={`/tasks/${task._id}/edit`} className="btn-secondary !p-2" aria-label="Edit task">
          <Pencil size={16} />
        </Link>
        <button onClick={() => onDelete(task)} className="btn-secondary !p-2 text-red-600" aria-label="Delete task">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
