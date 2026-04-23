import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { Spinner } from '../../components/common/Spinner.jsx';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from '../../config/demoAccounts.js';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const apiErrorMessage = (err, fallback) => {
  if (!err.response) {
    return 'Cannot reach the API. Usually: (1) Start MongoDB — e.g. in campusconnect run: docker compose up -d or start the MongoDB Windows service. (2) Then run: npm run dev.';
  }
  return err.response?.data?.message || fallback;
};

export default function Login() {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(tab);
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});
  const [loginLoading, setLoginLoading] = useState(false);

  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'student',
    branch: '',
    year: '',
  });
  const [regErrors, setRegErrors] = useState({});
  const [regLoading, setRegLoading] = useState(false);

  const showRegister = mode === 'register';

  const validateLogin = () => {
    const e = {};
    if (!loginForm.email.trim()) e.email = 'Email is required';
    else if (!emailRe.test(loginForm.email)) e.email = 'Invalid email';
    if (!loginForm.password) e.password = 'Password is required';
    setLoginErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateRegister = () => {
    const e = {};
    if (!regForm.name.trim()) e.name = 'Name is required';
    if (!regForm.email.trim()) e.email = 'Email is required';
    else if (!emailRe.test(regForm.email)) e.email = 'Invalid email';
    if (!regForm.password || regForm.password.length < 6) e.password = 'Min 6 characters';
    if (regForm.password !== regForm.confirm) e.confirm = 'Passwords do not match';
    if (!regForm.branch.trim()) e.branch = 'Branch is required';
    if (!regForm.year.trim()) e.year = 'Year is required';
    setRegErrors(e);
    return Object.keys(e).length === 0;
  };

  const onLogin = async (ev) => {
    ev.preventDefault();
    if (!validateLogin()) return;
    setLoginLoading(true);
    setLoginErrors({});
    try {
      await login(loginForm.email.trim(), loginForm.password);
      toast.success('Welcome back');
      navigate('/dashboard');
    } catch (err) {
      if (!err.response) {
        const msg = apiErrorMessage(err, 'Login failed');
        toast.error(msg);
        setLoginErrors({ form: msg });
      } else {
        const d = err.response.data || {};
        const full = [d.message || 'Login failed', d.hint].filter(Boolean).join(' — ');
        toast.error(full);
        setLoginErrors({ form: full });
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const onRegister = async (ev) => {
    ev.preventDefault();
    if (!validateRegister()) return;
    setRegLoading(true);
    setRegErrors({});
    try {
      await register({
        name: regForm.name.trim(),
        email: regForm.email.trim(),
        password: regForm.password,
        role: regForm.role,
        branch: regForm.branch.trim(),
        year: regForm.year.trim(),
      });
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      const msg = apiErrorMessage(err, 'Registration failed');
      toast.error(msg);
      setRegErrors({ form: msg });
    } finally {
      setRegLoading(false);
    }
  };

  const toggle = (m) => {
    setMode(m);
    navigate(m === 'register' ? '/login?tab=register' : '/login', { replace: true });
  };

  useEffect(() => {
    setMode(tab);
  }, [tab]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-slate-100 px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
        <h1 className="text-2xl font-bold text-center text-brand-800 mb-1">CampusConnect</h1>
        <p className="text-center text-slate-500 text-sm mb-6">Sign in to your campus workspace</p>
        <div className="flex rounded-lg bg-slate-100 p-1 mb-6">
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md ${!showRegister ? 'bg-white shadow text-brand-700' : 'text-slate-600'}`}
            onClick={() => toggle('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md ${showRegister ? 'bg-white shadow text-brand-700' : 'text-slate-600'}`}
            onClick={() => toggle('register')}
          >
            Register
          </button>
        </div>

        {!showRegister ? (
          <form onSubmit={onLogin} className="space-y-4">
            {loginErrors.form && <p className="text-sm text-red-600">{loginErrors.form}</p>}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                type="text"
                inputMode="email"
                autoComplete="username"
              />
              {loginErrors.email && <p className="text-xs text-red-600 mt-1">{loginErrors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                autoComplete="current-password"
              />
              {loginErrors.password && <p className="text-xs text-red-600 mt-1">{loginErrors.password}</p>}
            </div>
            <div className="flex justify-between text-sm">
              <Link to="/forgot-password" className="text-brand-600 hover:underline">
                Forgot password?
              </Link>
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loginLoading && <Spinner className="h-5 w-5 border-white border-t-transparent" />}
              Login
            </button>
            {import.meta.env.DEV && (
              <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                <p className="font-semibold text-slate-800">Empty database?</p>
                <p>
                  The API is up, but there is no user with the email you entered. Create demo accounts (MongoDB must be
                  running):
                </p>
                <code className="block bg-white p-2 rounded border text-[11px] select-all">npm run seed</code>
                <p className="text-slate-700">
                  Admin after seed: <span className="font-mono">{DEMO_ADMIN_EMAIL}</span> /{' '}
                  <span className="font-mono">{DEMO_ADMIN_PASSWORD}</span>
                </p>
                <button
                  type="button"
                  className="text-brand-600 font-medium hover:underline"
                  onClick={() =>
                    setLoginForm({ email: DEMO_ADMIN_EMAIL, password: DEMO_ADMIN_PASSWORD })
                  }
                >
                  Fill admin email &amp; password
                </button>
                <p className="text-slate-500 pt-1 border-t border-slate-200">
                  Check which DB the server uses:{' '}
                  <code className="text-[10px] bg-white px-1 rounded border">npm run db:users</code>
                </p>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={onRegister} className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
            {regErrors.form && <p className="text-sm text-red-600">{regErrors.form}</p>}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
              />
              {regErrors.name && <p className="text-xs text-red-600 mt-1">{regErrors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
                type="email"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
              />
              {regErrors.email && <p className="text-xs text-red-600 mt-1">{regErrors.email}</p>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  className="w-full border border-slate-200 rounded-lg px-3 py-2"
                  type="password"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                />
                {regErrors.password && <p className="text-xs text-red-600 mt-1">{regErrors.password}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm</label>
                <input
                  className="w-full border border-slate-200 rounded-lg px-3 py-2"
                  type="password"
                  value={regForm.confirm}
                  onChange={(e) => setRegForm({ ...regForm, confirm: e.target.value })}
                />
                {regErrors.confirm && <p className="text-xs text-red-600 mt-1">{regErrors.confirm}</p>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
              <select
                className="w-full border border-slate-200 rounded-lg px-3 py-2"
                value={regForm.role}
                onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
              >
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Branch</label>
                <input
                  className="w-full border border-slate-200 rounded-lg px-3 py-2"
                  value={regForm.branch}
                  onChange={(e) => setRegForm({ ...regForm, branch: e.target.value })}
                />
                {regErrors.branch && <p className="text-xs text-red-600 mt-1">{regErrors.branch}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                <input
                  className="w-full border border-slate-200 rounded-lg px-3 py-2"
                  value={regForm.year}
                  onChange={(e) => setRegForm({ ...regForm, year: e.target.value })}
                />
                {regErrors.year && <p className="text-xs text-red-600 mt-1">{regErrors.year}</p>}
              </div>
            </div>
            <button
              type="submit"
              disabled={regLoading}
              className="w-full py-2.5 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {regLoading && <Spinner className="h-5 w-5 border-white border-t-transparent" />}
              Create account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
