import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import * as eventApi from '../../api/event.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ev, setEv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await eventApi.getEvent(id);
      setEv(data.event);
    } catch {
      toast.error('Not found');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const uid = user?._id;
  const sameId = (a, b) => String(a?._id ?? a) === String(b?._id ?? b);
  const registered = uid && ev?.registeredUsers?.some((x) => sameId(x, uid));
  const seatsLeft = ev ? ev.capacity - (ev.registeredUsers?.length || 0) : 0;
  const full = seatsLeft <= 0 && !registered;

  const register = async () => {
    setBusy(true);
    try {
      await eventApi.registerEvent(id);
      toast.success('Registered');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    } finally {
      setBusy(false);
    }
  };

  const unregister = async () => {
    setBusy(true);
    try {
      await eventApi.unregisterEvent(id);
      toast.success('Unregistered');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    } finally {
      setBusy(false);
    }
  };

  if (loading || !ev) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link to="/events" className="text-sm text-brand-600 hover:underline">
        ← Events
      </Link>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          <h1 className="text-2xl font-bold">{ev.title}</h1>
          <Badge>{ev.type}</Badge>
          {registered && <Badge tone="success">Registered</Badge>}
        </div>
        <p className="text-slate-600 whitespace-pre-wrap">{ev.description}</p>
        <ul className="text-sm text-slate-600 space-y-1">
          <li>
            <strong>When:</strong> {format(new Date(ev.date), 'PPP')} {ev.time && `at ${ev.time}`}
          </li>
          <li>
            <strong>Where:</strong> {ev.venue || 'TBA'}
          </li>
          <li>
            <strong>Capacity:</strong> {ev.registeredUsers?.length || 0} / {ev.capacity} ({full ? 'full' : `${seatsLeft} left`})
          </li>
        </ul>
        {user?.role === 'student' && ev.status === 'upcoming' && ev.approvalStatus === 'approved' && (
          <div>
            {registered ? (
              <button
                type="button"
                disabled={busy}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium"
                onClick={unregister}
              >
                Unregister
              </button>
            ) : (
              <button
                type="button"
                disabled={busy || full}
                className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium disabled:opacity-50"
                onClick={register}
              >
                {full ? 'Event full' : 'Register'}
              </button>
            )}
          </div>
        )}
        {user?.role === 'admin' && (
          <p className="text-xs text-slate-400">Manage this event from the events list.</p>
        )}
      </div>
    </div>
  );
}
