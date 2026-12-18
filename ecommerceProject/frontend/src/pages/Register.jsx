import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getError } from '../api.js';


export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">Create account</h1>
      {error && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
      <form onSubmit={onSubmit} className="space-y-4">
        <input name="name" placeholder="Full name" required value={form.name} onChange={onChange} className="w-full rounded border px-3 py-2" />
        <input name="email" type="email" placeholder="Email" required value={form.email} onChange={onChange} className="w-full rounded border px-3 py-2" />
        <input name="password" type="password" placeholder="Password (min 6 characters)" required minLength={6} value={form.password} onChange={onChange} className="w-full rounded border px-3 py-2" />
        <button disabled={loading} className="w-full rounded bg-amber-600 py-2 text-white hover:bg-amber-700 disabled:opacity-50">
          {loading ? 'Creating...' : 'Register'}
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already have an account? <Link to="/login" className="text-slate-600 underline">Login</Link>
      </p>
    </div>
  );
}
