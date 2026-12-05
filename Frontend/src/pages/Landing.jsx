import { Link, Navigate } from 'react-router-dom';
import { Bell, CalendarDays, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const features = [
  { icon: Bell, title: 'Never miss a task', text: 'Get a reminder exactly when you want, minutes or days before a task is due.' },
  { icon: Mail, title: 'Email + browser + in-app', text: 'Reminders reach you on every channel, even when the tab is in the background.' },
  { icon: CalendarDays, title: 'Calendar & dashboard', text: 'See your day, week or month at a glance with progress charts.' },
  { icon: ShieldCheck, title: 'Private & secure', text: 'Your tasks are protected with JWT authentication and hashed passwords.' },
];

export default function Landing() {
  const { user } = useAuth();
  const { dark, toggle } = useTheme();
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <span className="text-lg font-bold text-indigo-600">⏰ Smart Todo</span>
        <div className="flex items-center gap-2">
          <button onClick={toggle} className="btn-secondary">{dark ? 'Light' : 'Dark'}</button>
          <Link to="/login" className="btn-secondary">Login</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
          Tasks that <span className="text-indigo-600">remind you</span> at the right time
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          Plan your tasks with an exact time and a reminder. Smart Todo notifies you by email, browser and in-app right before it matters.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/register" className="btn-primary !px-6 !py-3 text-base">Create free account</Link>
          <Link to="/login" className="btn-secondary !px-6 !py-3 text-base">I already have an account</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card">
            <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40">
              <Icon size={20} />
            </div>
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
