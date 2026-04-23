import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as authApi from '../../api/auth.api.js';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const e2 = {};
    if (password.length < 6) e2.password = 'Min 6 characters';
    if (password !== confirm) e2.confirm = 'Passwords do not match';
    setErrors(e2);
    if (Object.keys(e2).length) return;
    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      toast.success('Password updated — please login');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Reset failed';
      toast.error(msg);
      setErrors({ form: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow border border-slate-100 p-6">
        <h1 className="text-xl font-bold text-slate-800 mb-4">Set new password</h1>
        {errors.form && <p className="text-sm text-red-600 mb-2">{errors.form}</p>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">New password</label>
            <input
              type="password"
              className="w-full border rounded-lg px-3 py-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirm</label>
            <input
              type="password"
              className="w-full border rounded-lg px-3 py-2"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {errors.confirm && <p className="text-xs text-red-600 mt-1">{errors.confirm}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-brand-600 text-white font-medium disabled:opacity-60 flex justify-center items-center gap-2"
          >
            {loading && <Spinner className="h-5 w-5 border-white border-t-transparent" />}
            Update password
          </button>
        </form>
        <Link to="/login" className="block text-center text-sm text-brand-600 mt-4 hover:underline">
          Login
        </Link>
      </div>
    </div>
  );
}
