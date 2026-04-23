import { NavLink, Outlet } from 'react-router-dom';

const tabCls = ({ isActive }) =>
  `px-4 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`;

export default function AdminPanel() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin panel</h1>
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <NavLink to="/admin/pending" className={tabCls}>
          Pending content
        </NavLink>
        <NavLink to="/admin/users" className={tabCls}>
          Manage users
        </NavLink>
        <NavLink to="/admin/notices" className={tabCls}>
          Upload notices
        </NavLink>
      </div>
      <Outlet />
    </div>
  );
}
