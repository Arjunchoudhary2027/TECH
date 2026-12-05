import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, getDay, isSameDay, parse, startOfWeek } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { toast } from 'react-toastify';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TaskItem from '../components/TaskItem';
import Spinner from '../components/Spinner';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { 'en-US': enUS },
});

const COLORS = { High: '#ef4444', Medium: '#f59e0b', Low: '#10b981' };

export default function CalendarPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [selectedDate, setSelectedDate] = useState(new Date());

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const events = useMemo(
    () =>
      tasks.map((t) => {
        const start = new Date(t.taskDateTime);
        return { id: t._id, title: t.title, start, end: new Date(start.getTime() + 30 * 60000), resource: t };
      }),
    [tasks]
  );

  const dayTasks = tasks.filter((t) => isSameDay(new Date(t.taskDateTime), selectedDate));

  const toggle = async (task) => {
    try {
      await api.patch(`/tasks/${task._id}/complete`);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      toast.success('Task deleted');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (loading) return <div className="grid place-items-center py-20"><Spinner /></div>;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Calendar</h1>

      <div className="card h-[620px] !p-3">
        <Calendar
          localizer={localizer}
          events={events}
          date={date}
          view={view}
          views={['month', 'week', 'day']}
          onNavigate={setDate}
          onView={setView}
          selectable
          popup
          onSelectSlot={(slot) => setSelectedDate(slot.start)}
          onSelectEvent={(ev) => {
            setSelectedDate(ev.start);
            navigate(`/tasks/${ev.id}/edit`);
          }}
          eventPropGetter={(ev) => ({
            style: {
              backgroundColor: ev.resource.status === 'completed' ? '#94a3b8' : COLORS[ev.resource.priority],
              border: 'none',
              textDecoration: ev.resource.status === 'completed' ? 'line-through' : 'none',
            },
          })}
        />
      </div>

      <div>
        <h2 className="mb-3 font-semibold">Tasks on {format(selectedDate, 'PPPP')}</h2>
        {dayTasks.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">No tasks on this day. Click a date to view its tasks.</div>
        ) : (
          <div className="space-y-3">
            {dayTasks.map((t) => (
              <TaskItem key={t._id} task={t} timezone={user.timezone} onToggle={toggle} onDelete={remove} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
