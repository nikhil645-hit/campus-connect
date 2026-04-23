import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as authApi from '../../api/auth.api.js';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      toast.success('Check your email for reset instructions');
    } catch (err) {
      const msg = err.response?.data?.message || 'Request failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow border border-slate-100 p-6">
        <h1 className="text-xl font-bold text-slate-800 mb-2">Forgot password</h1>
        <p className="text-sm text-slate-500 mb-4">We will email you a reset link (Ethereal in dev — check server logs for preview URL).</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              className="w-full border rounded-lg px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
            />
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-brand-600 text-white font-medium disabled:opacity-60 flex justify-center items-center gap-2"
          >
            {loading && <Spinner className="h-5 w-5 border-white border-t-transparent" />}
            Send reset link
          </button>
        </form>
        <Link to="/login" className="block text-center text-sm text-brand-600 mt-4 hover:underline">
          Back to login
        </Link>
      </div>
    </div>
  );
}
