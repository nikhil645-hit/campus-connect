import { useState } from 'react';
import toast from 'react-hot-toast';
import * as deadlineApi from '../../api/deadline.api.js';
import { Spinner } from '../../components/common/Spinner.jsx';

export function DeadlineForm({ initial, onSuccess, onCancel }) {
  const [form, setForm] = useState({
    subject: initial?.subject || '',
    type: initial?.type || 'assignment',
    dueDate: initial?.dueDate ? new Date(initial.dueDate).toISOString().slice(0, 16) : '',
    notes: initial?.notes || '',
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
        dueDate: new Date(form.dueDate).toISOString(),
      };
      if (initial?._id) await deadlineApi.updateDeadline(initial._id, payload);
      else await deadlineApi.createDeadline(payload);
      toast.success(initial?._id ? 'Updated' : 'Created');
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
        <label className="block text-sm font-medium mb-1">Subject</label>
        <input
          className="w-full border rounded-lg px-3 py-2"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Type</label>
        <select
          className="w-full border rounded-lg px-3 py-2"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          {['assignment', 'exam', 'project', 'other'].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Due</label>
        <input
          type="datetime-local"
          className="w-full border rounded-lg px-3 py-2"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Notes</label>
        <textarea
          className="w-full border rounded-lg px-3 py-2"
          rows={3}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
