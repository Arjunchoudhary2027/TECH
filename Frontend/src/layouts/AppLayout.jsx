import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  Bell, CalendarDays, LayoutDashboard, ListTodo, LogOut, Menu, Moon, PlusCircle, Settings, Sun, X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { enablePush, pushSupported } from '../services/push';
import { errMsg } from '../services/api';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/tasks/new', label: 'Add Task', icon: PlusCircle },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [bannerHidden, setBannerHidden] = useState(false);

  const showBanner =
    !bannerHidden && pushSupported() && Notification.permission === 'default' && user.notificationPreferences?.browser;

  const handleEnable = async () => {
    try {
      await enablePush();
      toast.success('Browser notifications enabled');
    } catch (err) {
      toast.error(errMsg(err));
    }
    setBannerHidden(true);
  };

  return (
    <div className="min-h-screen lg:flex">
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white p-4 transition-transform dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link to="/dashboard" className="text-lg font-bold text-indigo-600">⏰ Smart Todo</Link>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon size={18} /> {label}
              {label === 'Notifications' && unreadCount > 0 && (
                <span className="ml-auto rounded-full bg-red-500 px-2 text-xs text-white">{unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
          <p className="hidden text-sm text-slate-500 dark:text-slate-400 sm:block">
            Welcome back, <span className="font-semibold text-slate-800 dark:text-slate-100">{user.name}</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={toggle} className="btn-secondary !p-2" aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => navigate('/notifications')} className="btn-secondary relative !p-2" aria-label="Notifications">
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-xs text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
            <button onClick={() => { logout(); navigate('/login'); }} className="btn-secondary">
              <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {showBanner && (
          <div className="flex flex-wrap items-center gap-3 bg-indigo-50 px-4 py-2 text-sm text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
            Get task reminders even when this tab is in the background.
            <button onClick={handleEnable} className="btn-primary !py-1">Enable notifications</button>
            <button onClick={() => setBannerHidden(true)} className="underline">Not now</button>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
