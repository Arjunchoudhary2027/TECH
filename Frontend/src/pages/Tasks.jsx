import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { toast } from 'react-toastify';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../hooks/useDebounce';
import TaskItem from '../components/TaskItem';
import Spinner from '../components/Spinner';

const FILTERS = [
  ['', 'All'],
  ['pending', 'Pending'],
  ['completed', 'Completed'],
  ['overdue', 'Overdue'],
];

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const debouncedSearch = useDebounce(search);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks', {
        params: { search: debouncedSearch || undefined, status: status || undefined, priority: priority || undefined },
      });
      setTasks(data);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, priority]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (task) => {
    try {
      await api.patch(`/tasks/${task._id}/complete`);
      toast.success(task.status === 'completed' ? 'Task marked as pending' : 'Task completed 🎉');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? Its reminder will be cancelled.`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      toast.success('Task deleted');
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">My Tasks</h1>
        <Link to="/tasks/new" className="btn-primary">+ New task</Link>
      </div>

      <div className="card flex flex-col gap-3 !p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" placeholder="Search by title..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([value, label]) => (
            <button key={label} onClick={() => setStatus(value)}
              className={status === value ? 'btn-primary !py-1.5' : 'btn-secondary !py-1.5'}>
              {label}
            </button>
          ))}
        </div>
        <select className="input md:!w-40" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16"><Spinner /></div>
      ) : tasks.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">No tasks found. Create your first one!</div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <TaskItem key={t._id} task={t} timezone={user.timezone} onToggle={toggle} onDelete={remove} />
          ))}
        </div>
      )}
    </div>
  );
}
