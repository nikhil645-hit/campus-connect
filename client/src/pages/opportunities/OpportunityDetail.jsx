import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import * as opportunityApi from '../../api/opportunity.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function OpportunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [opp, setOpp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await opportunityApi.getOpportunity(id);
      setOpp(data.opportunity);
    } catch {
      toast.error('Not found');
      navigate('/opportunities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const uid = user?._id;
  const sameId = (a, b) => String(a?._id ?? a) === String(b?._id ?? b);
  const saved = uid && opp?.savedBy?.some((x) => sameId(x, uid));
  const applied = uid && opp?.appliedBy?.some((x) => sameId(x, uid));

  const toggleSave = async () => {
    setBusy(true);
    try {
      await opportunityApi.toggleSave(id);
      toast.success('Updated');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    } finally {
      setBusy(false);
    }
  };

  const doApply = async () => {
    setBusy(true);
    try {
      await opportunityApi.markApplied(id);
      toast.success('Marked as applied');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    } finally {
      setBusy(false);
    }
  };

  if (loading || !opp) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/opportunities" className="text-sm text-brand-600 hover:underline">
        ← Back
      </Link>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap gap-2 items-start justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{opp.title}</h1>
          {opp.domain && <Badge tone="brand">{opp.domain}</Badge>}
        </div>
        <p className="text-slate-600">{opp.company}</p>
        <div className="text-sm text-slate-500 space-y-1">
          <p>
            <span className="font-medium text-slate-700">Stipend:</span> {opp.stipend || '—'}
          </p>
          <p>
            <span className="font-medium text-slate-700">Location:</span> {opp.location || '—'}
          </p>
          <p>
            <span className="font-medium text-slate-700">Deadline:</span>{' '}
            {format(new Date(opp.applicationDeadline), 'PPP p')}
          </p>
        </div>
        <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">{opp.description}</div>
        <div className="flex flex-wrap gap-2 pt-2">
          {opp.applyLink && (
            <a
              href={opp.applyLink}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium"
            >
              Apply externally
            </a>
          )}
          {user?.role === 'student' && (
            <>
              <button
                type="button"
                disabled={busy}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium"
                onClick={toggleSave}
              >
                {saved ? 'Unsave' : 'Save'}
              </button>
              <button
                type="button"
                disabled={busy || applied}
                className="px-4 py-2 rounded-lg border border-emerald-200 text-emerald-800 text-sm font-medium disabled:opacity-50"
                onClick={doApply}
              >
                {applied ? 'Applied' : 'Mark applied'}
              </button>
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <button
                type="button"
                disabled={busy}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm"
                onClick={toggleSave}
              >
                {saved ? 'Unsave' : 'Save'}
              </button>
              <button
                type="button"
                disabled={busy || applied}
                className="px-4 py-2 rounded-lg border text-sm"
                onClick={doApply}
              >
                {applied ? 'Applied' : 'Mark applied'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
