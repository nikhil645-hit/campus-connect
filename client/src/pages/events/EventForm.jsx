import { useState } from 'react';
import toast from 'react-hot-toast';
import * as eventApi from '../../api/event.api.js';
import { Spinner } from '../../components/common/Spinner.jsx';

export function EventForm({ initial, onSuccess, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    type: initial?.type || 'workshop',
    date: initial?.date ? new Date(initial.date).toISOString().slice(0, 10) : '',
    time: initial?.time || '',
    venue: initial?.venue || '',
    capacity: initial?.capacity || 50,
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        date: new Date(form.date).toISOString(),
        capacity: Number(form.capacity),
      };
      if (initial?._id) await eventApi.updateEvent(initial._id, payload);
      else await eventApi.createEvent(payload);
      toast.success(initial?._id ? 'Updated' : 'Submitted for approval');
      onSuccess?.();
    } catch (e2) {
      const msg = e2.response?.data?.message || 'Failed';
      setErr(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {err && <p className="text-sm text-red-600">{err}</p>}
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <input
          className="w-full border rounded-lg px-3 py-2"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          className="w-full border rounded-lg px-3 py-2"
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Type</label>
        <select
          className="w-full border rounded-lg px-3 py-2"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          {['workshop', 'seminar', 'fest', 'other'].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            className="w-full border rounded-lg px-3 py-2"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Time</label>
          <input
            className="w-full border rounded-lg px-3 py-2"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            placeholder="14:00"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Venue</label>
        <input
          className="w-full border rounded-lg px-3 py-2"
          value={form.venue}
          onChange={(e) => setForm({ ...form, venue: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Capacity</label>
        <input
          type="number"
          min={1}
          className="w-full border rounded-lg px-3 py-2"
          value={form.capacity}
          onChange={(e) => setForm({ ...form, capacity: e.target.value })}
          required
        />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" className="px-4 py-2 rounded-lg border" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-brand-600 text-white flex items-center gap-2 disabled:opacity-60"
        >
          {loading && <Spinner className="h-4 w-4 border-white border-t-transparent" />}
          Save
        </button>
      </div>
    </form>
  );
}
