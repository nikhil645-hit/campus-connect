import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as adminApi from '../../api/admin.api.js';
import * as userApi from '../../api/user.api.js';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await userApi.listUsers();
      setUsers(data.users || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (u) => {
    try {
      if (u.isBlocked) await adminApi.unblockUser(u._id);
      else await adminApi.blockUser(u._id);
      toast.success(u.isBlocked ? 'Unblocked' : 'Blocked');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (users.length === 0) {
    return <EmptyState icon="👥" title="No users" message="No accounts in the database." />;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-slate-500 border-b">
            <th className="py-3 px-4">Name</th>
            <th className="py-3 px-4">Email</th>
            <th className="py-3 px-4">Role</th>
            <th className="py-3 px-4">Branch</th>
            <th className="py-3 px-4">Year</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id} className="border-b border-slate-50">
              <td className="py-2 px-4 font-medium">{u.name}</td>
              <td className="py-2 px-4">{u.email}</td>
              <td className="py-2 px-4 capitalize">{u.role}</td>
              <td className="py-2 px-4">{u.branch}</td>
              <td className="py-2 px-4">{u.year}</td>
              <td className="py-2 px-4">{u.isBlocked ? 'Blocked' : 'Active'}</td>
              <td className="py-2 px-4">
                <button type="button" className="text-brand-600 hover:underline" onClick={() => toggle(u)}>
                  {u.isBlocked ? 'Unblock' : 'Block'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
