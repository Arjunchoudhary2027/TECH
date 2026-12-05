import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, CheckCircle2, Clock, ListTodo, Sun } from 'lucide-react';
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import { formatDateTime, priorityStyles } from '../utils/format';

function MiniList({ title, tasks, timezone, empty }) {
  return (
    <div className="card">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {tasks.length === 0 ? (
        <p className="text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => (
            <li key={t._id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
              <div className="min-w-0">
                <p className={`truncate font-medium ${t.status === 'completed' ? 'line-through opacity-60' : ''}`}>{t.title}</p>
                <p className="text-xs text-slate-500">{formatDateTime(t.taskDateTime, timezone)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${priorityStyles[t.priority]}`}>{t.priority}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/stats').then((r) => setStats(r.data)).catch((e) => toast.error(errMsg(e)));
  }, []);

  if (!stats) return <div className="grid place-items-center py-20"><Spinner /></div>;

  const statusData = [
    { name: 'Completed', value: stats.completed, color: '#10b981' },
    { name: 'Pending', value: stats.pending, color: '#6366f1' },
    { name: 'Overdue', value: stats.overdue, color: '#ef4444' },
  ];
  const priorityData = Object.entries(stats.priority).map(([name, count]) => ({ name, count }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link to="/tasks/new" className="btn-primary">+ New task</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total tasks" value={stats.total} icon={ListTodo} />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} color="text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} color="text-amber-600 bg-amber-100 dark:bg-amber-900/40" />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} color="text-red-600 bg-red-100 dark:bg-red-900/40" />
        <StatCard label="Today" value={stats.today} icon={Sun} color="text-sky-600 bg-sky-100 dark:bg-sky-900/40" />
        <StatCard label="Upcoming" value={stats.upcoming} icon={CalendarClock} color="text-purple-600 bg-purple-100 dark:bg-purple-900/40" />
      </div>

      <div className="card">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold">Completion rate</span>
          <span>{stats.completionPercentage}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="h-full rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${stats.completionPercentage}%` }} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-2 font-semibold">Task status</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {statusData.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <h2 className="mb-2 font-semibold">Tasks by priority</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={priorityData}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MiniList title="Today's tasks" tasks={stats.todayTasks} timezone={user.timezone} empty="Nothing scheduled for today." />
        <MiniList title="Upcoming tasks" tasks={stats.upcomingTasks} timezone={user.timezone} empty="No upcoming tasks." />
      </div>
    </div>
  );
}
