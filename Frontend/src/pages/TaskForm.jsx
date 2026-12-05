import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { REMINDER_OPTIONS, reminderLabel } from '../utils/format';

export default function TaskForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: '',
    description: '',
    taskDate: '',
    taskTime: '',
    reminderMinutesBefore: user.notificationPreferences?.defaultReminderMinutes ?? 10,
    priority: 'Medium',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api
      .get(`/tasks/${id}`)
      .then(({ data }) =>
        setForm({
          title: data.title,
          description: data.description || '',
          taskDate: data.taskDate,
          taskTime: data.taskTime,
          reminderMinutesBefore: data.reminderMinutesBefore,
          priority: data.priority,
        })
      )
      .catch((err) => {
        toast.error(errMsg(err, 'Task not found'));
        navigate('/tasks');
      })
      .finally(() => setLoading(false));
  }, [id, editing, navigate]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.taskDate) next.taskDate = 'Pick a date';
    if (!form.taskTime) next.taskTime = 'Pick a time';
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = { ...form, title: form.title.trim(), reminderMinutesBefore: Number(form.reminderMinutesBefore) };
    setBusy(true);
    try {
      if (editing) await api.put(`/tasks/${id}`, payload);
      else await api.post('/tasks', payload);
      toast.success(editing ? 'Task updated, reminder rescheduled' : 'Task created, reminder scheduled');
      navigate('/tasks');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="grid place-items-center py-20"><Spinner /></div>;

  const options = REMINDER_OPTIONS.includes(Number(form.reminderMinutesBefore))
    ? REMINDER_OPTIONS
    : [...REMINDER_OPTIONS, Number(form.reminderMinutesBefore)].sort((a, b) => a - b);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">{editing ? 'Edit task' : 'Add task'}</h1>
      <form onSubmit={submit} className="card space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" className="input" value={form.title} onChange={set('title')} maxLength={120}
            placeholder="Add Your Task" />
          {errors.title && <p className="error-text">{errors.title}</p>}
        </div>

        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" rows={3} className="input" value={form.description} onChange={set('description')}
            maxLength={1000} placeholder="Optional details..." />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="taskDate">Date</label>
            <input id="taskDate" type="date" className="input" value={form.taskDate} onChange={set('taskDate')} />
            {errors.taskDate && <p className="error-text">{errors.taskDate}</p>}
          </div>
          <div>
            <label className="label" htmlFor="taskTime">Time</label>
            <input id="taskTime" type="time" className="input" value={form.taskTime} onChange={set('taskTime')} />
            {errors.taskTime && <p className="error-text">{errors.taskTime}</p>}
          </div>
          <div>
            <label className="label" htmlFor="reminder">Remind me</label>
            <select id="reminder" className="input" value={form.reminderMinutesBefore} onChange={set('reminderMinutesBefore')}>
              {options.map((m) => <option key={m} value={m}>{reminderLabel(m)}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="priority">Priority</label>
            <select id="priority" className="input" value={form.priority} onChange={set('priority')}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-slate-500">Times use your timezone: {user.timezone}</p>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => navigate('/tasks')}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Create task'}</button>
        </div>
      </form>
    </div>
  );
}
