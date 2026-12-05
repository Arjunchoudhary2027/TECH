import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) next.confirm = 'Passwords do not match';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await register(form.name.trim(), form.email, form.password);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(errMsg(err, 'Registration failed'));
    } finally {
      setBusy(false);
    }
  };

  const fields = [
    ['name', 'Full name', 'text', 'name'],
    ['email', 'Email', 'email', 'email'],
    ['password', 'Password', 'password', 'new-password'],
    ['confirm', 'Confirm password', 'password', 'new-password'],
  ];

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4" noValidate>
        <div>
          <h1 className="text-2xl font-bold">Create account</h1>
          <p className="text-sm text-slate-500">Start planning with smart reminders</p>
        </div>
        {fields.map(([key, label, type, auto]) => (
          <div key={key}>
            <label className="label" htmlFor={key}>{label}</label>
            <input id={key} type={type} className="input" value={form[key]} onChange={set(key)} autoComplete={auto} />
            {errors[key] && <p className="error-text">{errors[key]}</p>}
          </div>
        ))}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
        <p className="text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="font-medium text-indigo-600">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
