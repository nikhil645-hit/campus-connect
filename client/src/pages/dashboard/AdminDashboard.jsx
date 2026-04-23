import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as adminApi from '../../api/admin.api.js';
import * as userApi from '../../api/user.api.js';
import { Spinner } from '../../components/common/Spinner.jsx';
import { Modal } from '../../components/common/Modal.jsx';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState({ opportunities: [], events: [] });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeFile, setNoticeFile] = useState(null);
  const [noticeLoading, setNoticeLoading] = useState(false);
  const [rejectModal, setRejectModal] = useState({ open: false, type: null, id: null, reason: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [dash, pen, uRes] = await Promise.all([
        adminApi.dashboard(),
        adminApi.pendingContent(),
        userApi.listUsers(),
      ]);
      setStats(dash.data.stats);
      setPending({ opportunities: pen.data.opportunities || [], events: pen.data.events || [] });
      setUsers(uRes.data.users || []);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approveOpp = async (id) => {
    try {
      await adminApi.approveOpportunity(id);
      toast.success('Opportunity approved');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const rejectOpp = async () => {
    if (!rejectModal.id) return;
    try {
      await adminApi.rejectOpportunity(rejectModal.id, rejectModal.reason);
      toast.success('Rejected');
      setRejectModal({ open: false, type: null, id: null, reason: '' });
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const approveEv = async (id) => {
    try {
      await adminApi.approveEvent(id);
      toast.success('Event approved');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const rejectEv = async () => {
    if (!rejectModal.id) return;
    try {
      await adminApi.rejectEvent(rejectModal.id, rejectModal.reason);
      toast.success('Rejected');
      setRejectModal({ open: false, type: null, id: null, reason: '' });
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const toggleBlock = async (u) => {
    try {
      if (u.isBlocked) await adminApi.unblockUser(u._id);
      else await adminApi.blockUser(u._id);
      toast.success(u.isBlocked ? 'User unblocked' : 'User blocked');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const submitNotice = async (e) => {
    e.preventDefault();
    setNoticeLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', noticeTitle);
      fd.append('body', noticeBody);
      if (noticeFile) fd.append('file', noticeFile);
      await adminApi.createNotice(fd);
      toast.success('Notice uploaded');
      setNoticeTitle('');
      setNoticeBody('');
      setNoticeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setNoticeLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>
        <Link to="/admin" className="text-sm text-brand-600 hover:underline">
          Full admin panel
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Total users', stats.userCount],
          ['Pending approvals', stats.pendingApprovals],
          ['Events today', stats.eventsToday],
          ['Active opportunities', stats.activeOpportunities],
        ].map(([k, v]) => (
          <div key={k} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-sm text-slate-500">{k}</div>
            <div className="text-2xl font-bold text-slate-900">{v}</div>
          </div>
        ))}
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-4">
        <h2 className="font-semibold text-lg mb-3">Pending approvals</h2>
        <div className="space-y-4">
          {pending.opportunities.length === 0 && pending.events.length === 0 && (
            <p className="text-slate-500 text-sm">Nothing waiting for review.</p>
          )}
          {pending.opportunities.map((o) => (
            <div key={o._id} className="flex flex-wrap gap-2 items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-medium">{o.title}</span>
                <span className="text-xs text-slate-500 ml-2">Opportunity</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-sm"
                  onClick={() => approveOpp(o._id)}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="px-3 py-1 rounded-lg border border-red-200 text-red-700 text-sm"
                  onClick={() => setRejectModal({ open: true, type: 'opp', id: o._id, reason: '' })}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
          {pending.events.map((ev) => (
            <div key={ev._id} className="flex flex-wrap gap-2 items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-medium">{ev.title}</span>
                <span className="text-xs text-slate-500 ml-2">Event</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-sm"
                  onClick={() => approveEv(ev._id)}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="px-3 py-1 rounded-lg border border-red-200 text-red-700 text-sm"
                  onClick={() => setRejectModal({ open: true, type: 'ev', id: ev._id, reason: '' })}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-4 overflow-x-auto">
        <h2 className="font-semibold text-lg mb-3">Recent users</h2>
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.slice(0, 8).map((u) => (
              <tr key={u._id} className="border-b border-slate-50">
                <td className="py-2 pr-4 font-medium">{u.name}</td>
                <td className="py-2 pr-4">{u.email}</td>
                <td className="py-2 pr-4 capitalize">{u.role}</td>
                <td className="py-2 pr-4">{u.isBlocked ? 'Blocked' : 'Active'}</td>
                <td className="py-2">
                  <button
                    type="button"
                    className="text-brand-600 hover:underline"
                    onClick={() => toggleBlock(u)}
                  >
                    {u.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-4">
        <h2 className="font-semibold text-lg mb-3">Upload official notice</h2>
        <form onSubmit={submitNotice} className="space-y-3 max-w-lg">
          <input
            className="w-full border rounded-lg px-3 py-2"
            placeholder="Title"
            value={noticeTitle}
            onChange={(e) => setNoticeTitle(e.target.value)}
            required
          />
          <textarea
            className="w-full border rounded-lg px-3 py-2"
            placeholder="Message"
            rows={3}
            value={noticeBody}
            onChange={(e) => setNoticeBody(e.target.value)}
          />
          <input type="file" accept=".pdf,image/*" onChange={(e) => setNoticeFile(e.target.files?.[0] || null)} />
          <button
            type="submit"
            disabled={noticeLoading}
            className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium disabled:opacity-60"
          >
            {noticeLoading ? 'Uploading…' : 'Submit notice'}
          </button>
        </form>
      </section>

      <Modal
        open={rejectModal.open}
        onClose={() => setRejectModal({ open: false, type: null, id: null, reason: '' })}
        title="Rejection reason"
      >
        <textarea
          className="w-full border rounded-lg px-3 py-2 mb-3"
          rows={3}
          value={rejectModal.reason}
          onChange={(e) => setRejectModal((r) => ({ ...r, reason: e.target.value }))}
          placeholder="Explain briefly…"
        />
        <div className="flex justify-end gap-2">
          <button type="button" className="px-3 py-2 rounded-lg border" onClick={() => setRejectModal({ open: false, type: null, id: null, reason: '' })}>
            Cancel
          </button>
          <button
            type="button"
            className="px-3 py-2 rounded-lg bg-red-600 text-white"
            onClick={() => (rejectModal.type === 'opp' ? rejectOpp() : rejectEv())}
          >
            Reject
          </button>
        </div>
      </Modal>
    </div>
  );
}
