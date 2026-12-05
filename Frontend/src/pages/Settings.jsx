import { useState } from 'react';
import { toast } from 'react-toastify';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { disablePush, enablePush, pushSupported } from '../services/push';
import { REMINDER_OPTIONS, reminderLabel } from '../utils/format';

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
      <input type="checkbox" className="h-5 w-5 accent-indigo-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export default function Settings() {
  const { user, setUser } = useAuth();
  const prefs = user.notificationPreferences || {};

  const [profile, setProfile] = useState({ name: user.name, timezone: user.timezone });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  const zones = Array.from(
    new Set([
      'UTC',
      user.timezone,
      ...(typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []),
    ])
  );

  const saveProfile = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) return toast.error('Name must be at least 2 characters');
    setBusy(true);
    try {
      const { data } = await api.put('/auth/profile', { name: profile.name.trim(), timezone: profile.timezone });
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const savePrefs = async (patch) => {
    const { data } = await api.put('/auth/profile', { notificationPreferences: patch });
    setUser(data.user);
  };

  const togglePref = (key) => async (value) => {
    try {
      if (key === 'browser') {
        if (value) await enablePush();
        else await disablePush();
      }
      await savePrefs({ [key]: value });
      toast.success('Preferences saved');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const changeDefault = async (e) => {
    try {
      await savePrefs({ defaultReminderMinutes: Number(e.target.value) });
      toast.success('Default reminder saved');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    setBusy(true);
    try {
      await api.put('/auth/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password updated');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    try {
      await api.post('/push/test');
      toast.success('Test notification sent');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Profile & Settings</h1>

      <form onSubmit={saveProfile} className="card space-y-4">
        <h2 className="font-semibold">Profile</h2>
        <div>
          <label className="label">Email</label>
          <input className="input opacity-70" value={user.email} disabled />
        </div>
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="tz">Timezone</label>
          <select id="tz" className="input" value={profile.timezone} onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}>
            {zones.map((z) => <option key={z}>{z}</option>)}
          </select>
          <p className="mt-1 text-xs text-slate-500">New and edited tasks use this timezone. Existing tasks keep their exact moment in time.</p>
        </div>
        <button className="btn-primary" disabled={busy}>Save profile</button>
      </form>

      <div className="card space-y-1">
        <h2 className="mb-2 font-semibold">Notification preferences</h2>
        <Toggle label="Email notifications" hint={`Sent to ${user.email}`} checked={prefs.email !== false} onChange={togglePref('email')} />
        <Toggle
          label="Browser notifications"
          hint={pushSupported() ? 'Works even when the site is in the background' : 'Not supported in this browser'}
          checked={prefs.browser !== false && pushSupported() && Notification.permission === 'granted'}
          onChange={togglePref('browser')}
        />
        <Toggle label="In-app notifications" hint="Real-time toasts, badge and history" checked={prefs.inApp !== false} onChange={togglePref('inApp')} />
        <div className="pt-3">
          <label className="label" htmlFor="defrem">Default reminder</label>
          <select id="defrem" className="input" value={prefs.defaultReminderMinutes ?? 10} onChange={changeDefault}>
            {REMINDER_OPTIONS.map((m) => <option key={m} value={m}>{reminderLabel(m)}</option>)}
          </select>
        </div>
        <div className="pt-3">
          <button type="button" className="btn-secondary" onClick={sendTest}>Send test browser notification</button>
        </div>
      </div>

      <form onSubmit={changePassword} className="card space-y-4">
        <h2 className="font-semibold">Change password</h2>
        {[
          ['currentPassword', 'Current password', 'current-password'],
          ['newPassword', 'New password', 'new-password'],
          ['confirm', 'Confirm new password', 'new-password'],
        ].map(([key, label, auto]) => (
          <div key={key}>
            <label className="label" htmlFor={key}>{label}</label>
            <input id={key} type="password" className="input" autoComplete={auto} value={passwords[key]}
              onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })} />
          </div>
        ))}
        <button className="btn-primary" disabled={busy}>Update password</button>
      </form>
    </div>
  );
}
