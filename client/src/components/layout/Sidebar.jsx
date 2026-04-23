import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

const itemCls = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
    isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
  }`;

const links = (role) => {
  const base = [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { to: '/opportunities', label: 'Opportunities', icon: '💼' },
    { to: '/deadlines', label: 'Deadlines', icon: '📅' },
    { to: '/events', label: 'Events', icon: '🎪' },
    { to: '/messages', label: 'Messages', icon: '💬' },
    { to: '/profile', label: 'Profile', icon: '👤' },
  ];
  if (role === 'admin') {
    base.push({ to: '/admin', label: 'Admin', icon: '⚙️' });
  }
  return base;
};

export const Sidebar = ({ open, onClose }) => (
  <>
    {open && (
      <button
        type="button"
        className="fixed inset-0 bg-black/30 z-30 lg:hidden"
        aria-label="Close sidebar"
        onClick={onClose}
      />
    )}
    <aside
      className={`fixed lg:static inset-y-0 left-0 z-40 w-56 bg-white border-r border-slate-200 transform transition-transform lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-4 h-full flex flex-col">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Menu</div>
        <nav className="flex flex-col gap-0.5 flex-1">
          <SidebarLinks onNavigate={onClose} />
        </nav>
      </div>
    </aside>
  </>
);

const SidebarLinks = ({ onNavigate }) => {
  const { user } = useAuth();
  return links(user?.role).map((l) => (
    <NavLink key={l.to} to={l.to} className={itemCls} onClick={() => onNavigate?.()}>
      <span>{l.icon}</span>
      {l.label}
    </NavLink>
  ));
};
