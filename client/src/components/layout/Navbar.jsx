import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { NotificationBell } from '../common/NotificationBell.jsx';
import { assetUrl } from '../../utils/assets.js';

const linkCls = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`;

export const Navbar = ({ onMenu }) => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">
        <button
          type="button"
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          onClick={onMenu}
          aria-label="Open menu"
        >
          ☰
        </button>
        <Link to="/dashboard" className="font-bold text-brand-700 text-lg">
          CampusConnect
        </Link>
        <nav className="hidden lg:flex items-center gap-1 ml-4">
          <NavLink to="/dashboard" className={linkCls}>
            Dashboard
          </NavLink>
          <NavLink to="/opportunities" className={linkCls}>
            Opportunities
          </NavLink>
          <NavLink to="/deadlines" className={linkCls}>
            Deadlines
          </NavLink>
          <NavLink to="/events" className={linkCls}>
            Events
          </NavLink>
          <NavLink to="/messages" className={linkCls}>
            Messages
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={linkCls}>
              Admin
            </NavLink>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <NotificationBell />
          <div className="relative" ref={ref}>
            <button
              type="button"
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-100"
              onClick={() => setOpen((o) => !o)}
            >
              {user?.profilePic ? (
                <img src={assetUrl(user.profilePic)} alt="" className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="h-8 w-8 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center font-semibold">
                  {initials}
                </span>
              )}
              <span className="hidden sm:inline text-sm font-medium text-slate-700 max-w-[120px] truncate">
                {user?.name}
              </span>
            </button>
            {open && (
              <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-50">
                <Link
                  to="/profile"
                  className="block px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  onClick={() => setOpen(false)}
                >
                  Profile
                </Link>
                <button
                  type="button"
                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  onClick={() => {
                    setOpen(false);
                    logout();
                    navigate('/login');
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
