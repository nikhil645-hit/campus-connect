import { useState } from 'react';
import toast from 'react-hot-toast';
import * as opportunityApi from '../../api/opportunity.api.js';
import { Spinner } from '../../components/common/Spinner.jsx';

const empty = {
  title: '',
  company: '',
  description: '',
  domain: '',
  stipend: '',
  location: '',
  applicationDeadline: '',
  applyLink: '',
};

export function OpportunityForm({ initial, onSuccess, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...empty,
    ...initial,
    applicationDeadline: initial?.applicationDeadline
      ? new Date(initial.applicationDeadline).toISOString().slice(0, 16)
      : '',
  }));
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const payload = {
        ...form,
        applicationDeadline: new Date(form.applicationDeadline).toISOString(),
      };
      if (initial?._id) {
        await opportunityApi.updateOpportunity(initial._id, payload);
        toast.success('Updated');
      } else {
        await opportunityApi.createOpportunity(payload);
        toast.success('Submitted for approval');
      }
      onSuccess?.();
    } catch (err) {
      const msg = err.response?.data?.message || 'Save failed';
      toast.error(msg);
      setErrors({ form: msg });
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, type = 'text', props = {}) => (
    <div key={key}>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        type={type}
        className="w-full border border-slate-200 rounded-lg px-3 py-2"
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        {...props}
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-3">
      {errors.form && <p className="text-sm text-red-600">{errors.form}</p>}
      {field('title', 'Title', 'text', { required: true })}
      {field('company', 'Company', 'text', { required: true })}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea
          className="w-full border border-slate-200 rounded-lg px-3 py-2"
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      {field('domain', 'Domain')}
      {field('stipend', 'Stipend')}
      {field('location', 'Location')}
      {field('applicationDeadline', 'Application deadline', 'datetime-local', { required: true })}
      {field('applyLink', 'Apply link (URL)')}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="px-4 py-2 rounded-lg border border-slate-200" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-brand-600 text-white font-medium disabled:opacity-60 flex items-center gap-2"
        >
          {loading && <Spinner className="h-4 w-4 border-white border-t-transparent" />}
          Save
        </button>
      </div>
    </form>
  );
}
