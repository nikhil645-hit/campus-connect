import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import * as eventApi from '../../api/event.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSocket } from '../../hooks/useSocket.js';
import { Badge } from '../../components/common/Badge.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { EventForm } from './EventForm.jsx';

export default function EventList() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState('upcoming');
  const [events, setEvents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, edit: null });

  const load = async () => {
    setLoading(true);
    try {
      const statusParam = tab === 'past' ? { status: 'past' } : tab === 'upcoming' ? { status: 'upcoming' } : {};
      const [evRes, regRes, nRes] = await Promise.all([
        eventApi.listEvents(statusParam),
        eventApi.listRegistered(),
        eventApi.listAnnouncements(),
      ]);
      setEvents(evRes.data.events || []);
      const reg = new Set((regRes.data.events || []).map((e) => e._id));
      setRegisteredIds(reg);
      setNotices(nRes.data.notices || []);
    } catch {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab !== 'announcements') load();
    else {
      (async () => {
        setLoading(true);
        try {
          const nRes = await eventApi.listAnnouncements();
          setNotices(nRes.data.notices || []);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [tab]);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => {
      toast.success('New event published');
      load();
    };
    socket.on('new_event', onNew);
    return () => socket.off('new_event', onNew);
  }, [socket]);

  const uid = user?._id;
  const filtered = tab === 'announcements' ? [] : events.filter((e) => e.approvalStatus === 'approved');

  const isRegistered = (ev) =>
    registeredIds.has(ev._id) || ev.registeredUsers?.some((x) => String(x._id || x) === String(uid));

  const removeEv = async (id) => {
    if (!window.confirm('Delete event?')) return;
    try {
      await eventApi.deleteEvent(id);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Events & announcements</h1>
        {isAdmin && (
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium"
            onClick={() => setModal({ open: true, edit: null })}
          >
            Create event
          </button>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {['upcoming', 'past', 'announcements'].map((t) => (
          <button
            key={t}
            type="button"
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'
            }`}
            onClick={() => setTab(t)}
          >
            {t === 'announcements' ? 'All announcements' : `${t} events`}
          </button>
        ))}
      </div>

      {tab === 'announcements' ? (
        notices.length === 0 ? (
          <EmptyState icon="📢" title="No notices" message="Admins can upload official notices from the admin panel." />
        ) : (
          <ul className="space-y-3">
            {notices.map((n) => (
              <li key={n._id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="font-semibold text-slate-900">{n.title}</div>
                {n.body && <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{n.body}</p>}
                {n.fileUrl && (
                  <a
                    href={`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}${n.fileUrl}`}
                    className="text-sm text-brand-600 mt-2 inline-block"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download attachment
                  </a>
                )}
                <p className="text-xs text-slate-400 mt-2">
                  Posted {n.createdAt ? format(new Date(n.createdAt), 'PPP') : ''}
                </p>
              </li>
            ))}
          </ul>
        )
      ) : filtered.length === 0 ? (
        <EmptyState icon="🎪" title="No events" message="Nothing in this tab yet." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ev) => {
            const seatsLeft = ev.capacity - (ev.registeredUsers?.length || 0);
            const reg = isRegistered(ev);
            return (
              <article key={ev._id} className="bg-white border border-slate-200 rounded-xl p-4 relative">
                {reg && (
                  <span className="absolute top-2 right-2 text-green-600 text-lg" title="Registered">
                    ✓
                  </span>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <Link to={`/events/${ev._id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                    {ev.title}
                  </Link>
                  <Badge tone="brand">{ev.type}</Badge>
                </div>
                <p className="text-sm text-slate-500">{format(new Date(ev.date), 'PPP')} {ev.time && `· ${ev.time}`}</p>
                <p className="text-sm text-slate-600 mt-1">{ev.venue}</p>
                <p className="text-xs text-slate-500 mt-2">
                  {seatsLeft <= 0 ? 'Full' : `${seatsLeft} seats left`} / {ev.capacity}
                </p>
                {isAdmin && (
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      className="text-sm text-brand-600"
                      onClick={() => setModal({ open: true, edit: ev })}
                    >
                      Edit
                    </button>
                    <button type="button" className="text-sm text-red-600" onClick={() => removeEv(ev._id)}>
                      Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, edit: null })}
        title={modal.edit ? 'Edit event' : 'New event'}
        size="lg"
      >
        <EventForm
          initial={modal.edit || undefined}
          onCancel={() => setModal({ open: false, edit: null })}
          onSuccess={() => {
            setModal({ open: false, edit: null });
            load();
          }}
        />
      </Modal>
    </div>
  );
}
