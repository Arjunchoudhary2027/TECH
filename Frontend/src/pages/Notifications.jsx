import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useNotifications } from '../context/NotificationContext';
import { errMsg } from '../services/api';
import Spinner from '../components/Spinner';

export default function Notifications() {
  const { notifications, unreadCount, loading, markRead, markAllRead, remove } = useNotifications();

  const run = (fn) => async (...args) => {
    try {
      await fn(...args);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          Notifications {unreadCount > 0 && <span className="ml-2 rounded-full bg-red-500 px-2 py-0.5 text-sm text-white">{unreadCount}</span>}
        </h1>
        <button className="btn-secondary" onClick={run(markAllRead)} disabled={unreadCount === 0}>
          <CheckCheck size={16} /> Mark all as read
        </button>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16"><Spinner /></div>
      ) : notifications.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">No notifications yet. Reminders will show up here.</div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n._id}
              className={`card flex items-start gap-3 !p-4 ${n.isRead ? 'opacity-70' : 'border-indigo-300 dark:border-indigo-700'}`}>
              <div className="mt-0.5 text-indigo-600"><Bell size={18} /></div>
              <button className="min-w-0 flex-1 text-left" onClick={() => !n.isRead && run(markRead)(n._id)}>
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                <p className="mt-1 text-xs text-slate-500">{new Date(n.sentAt).toLocaleString()}</p>
              </button>
              {!n.isRead && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600" />}
              <button className="btn-secondary !p-2 text-red-600" onClick={() => run(remove)(n._id)} aria-label="Delete notification">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
