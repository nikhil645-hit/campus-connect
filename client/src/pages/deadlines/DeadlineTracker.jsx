import { useCallback, useEffect, useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { format, isWithinInterval, addHours } from 'date-fns';
import toast from 'react-hot-toast';
import * as deadlineApi from '../../api/deadline.api.js';
import { useSocket } from '../../hooks/useSocket.js';
import { Modal } from '../../components/common/Modal.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { DeadlineForm } from './DeadlineForm.jsx';

const colorFor = (d) => {
  if (d.isCompleted) return '#22c55e';
  const due = new Date(d.dueDate);
  const now = new Date();
  if (due < now) return '#ef4444';
  if (isWithinInterval(due, { start: now, end: addHours(now, 24) })) return '#f59e0b';
  if (isWithinInterval(due, { start: now, end: addHours(now, 24 * 7) })) return '#eab308';
  return '#3b82f6';
};

export default function DeadlineTracker() {
  const { socket } = useSocket();
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, edit: null });
  const [detail, setDetail] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await deadlineApi.listDeadlines();
      setDeadlines(data.deadlines || []);
    } catch {
      toast.error('Failed to load deadlines');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const onRem = () => {
      toast('Deadline reminder', { icon: '⏰' });
      load();
    };
    socket.on('deadline_reminder', onRem);
    return () => socket.off('deadline_reminder', onRem);
  }, [socket, load]);

  const events = useMemo(
    () =>
      deadlines.map((d) => ({
        id: d._id,
        title: d.isCompleted ? `✓ ${d.subject}` : d.subject,
        start: d.dueDate,
        backgroundColor: colorFor(d),
        borderColor: colorFor(d),
        extendedProps: { deadline: d },
      })),
    [deadlines]
  );

  const sortedList = useMemo(
    () => [...deadlines].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)),
    [deadlines]
  );

  const openDetail = (d) => setDetail(d);

  const remove = async (id) => {
    if (!window.confirm('Delete this deadline?')) return;
    try {
      await deadlineApi.deleteDeadline(id);
      toast.success('Deleted');
      setDetail(null);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const complete = async (id) => {
    try {
      await deadlineApi.completeDeadline(id);
      toast.success('Marked complete');
      setDetail(null);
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
        <h1 className="text-2xl font-bold">Academic deadlines</h1>
        <button
          type="button"
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium"
          onClick={() => setModal({ open: true, edit: null })}
        >
          Add deadline
        </button>
      </div>

      {deadlines.length === 0 ? (
        <EmptyState
          icon="📅"
          title="No deadlines yet"
          message="Add assignments, exams, and projects to see them on your calendar."
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-2">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              height="auto"
              events={events}
              eventClick={(info) => openDetail(info.event.extendedProps.deadline)}
            />
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 max-h-[520px] overflow-y-auto">
            <h2 className="font-semibold mb-3 text-slate-800">Upcoming</h2>
            <ul className="space-y-2">
              {sortedList.map((d) => (
                <li key={d._id}>
                  <button
                    type="button"
                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm ${
                      d.isCompleted ? 'line-through text-slate-400 border-slate-100' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                    onClick={() => openDetail(d)}
                  >
                    <div className="font-medium text-slate-800">{d.subject}</div>
                    <div className="text-xs text-slate-500">
                      {format(new Date(d.dueDate), 'PPp')} · {d.type}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false, edit: null })} title={modal.edit ? 'Edit deadline' : 'New deadline'}>
        <DeadlineForm
          initial={modal.edit || undefined}
          onCancel={() => setModal({ open: false, edit: null })}
          onSuccess={() => {
            setModal({ open: false, edit: null });
            load();
          }}
        />
      </Modal>

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.subject || 'Deadline'}>
        {detail && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Due {format(new Date(detail.dueDate), 'PPpp')} ({detail.type})
            </p>
            {detail.notes && <p className="text-sm whitespace-pre-wrap">{detail.notes}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="px-3 py-2 rounded-lg border text-sm"
                onClick={() => {
                  setModal({ open: true, edit: detail });
                  setDetail(null);
                }}
              >
                Edit
              </button>
              <button type="button" className="px-3 py-2 rounded-lg border border-red-200 text-red-700 text-sm" onClick={() => remove(detail._id)}>
                Delete
              </button>
              {!detail.isCompleted && (
                <button type="button" className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm" onClick={() => complete(detail._id)}>
                  Mark complete
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
