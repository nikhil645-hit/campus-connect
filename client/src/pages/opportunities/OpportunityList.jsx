import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import * as opportunityApi from '../../api/opportunity.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { Badge } from '../../components/common/Badge.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { OpportunityForm } from './OpportunityForm.jsx';

export default function OpportunityList() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState('all');
  const [domain, setDomain] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editOpp, setEditOpp] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      if (tab === 'saved') {
        const { data } = await opportunityApi.listSaved();
        setList(data.opportunities || []);
      } else if (tab === 'applied') {
        const { data } = await opportunityApi.listApplied();
        setList(data.opportunities || []);
      } else {
        const p = {};
        if (domain) p.domain = domain;
        if (search.trim()) p.search = search.trim();
        if (sort === 'deadline') p.sort = 'deadline';
        if (sort === 'stipend') p.sort = 'stipend';
        if (isAdmin) p.status = 'approved';
        const { data } = await opportunityApi.listOpportunities(p);
        let rows = data.opportunities || [];
        if (sort === 'stipend') {
          rows = [...rows].sort((a, b) => String(a.stipend).localeCompare(String(b.stipend)));
        }
        setList(rows);
      }
    } catch {
      toast.error('Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [tab, domain, search, sort, isAdmin]);

  const removeOpp = async (id) => {
    if (!window.confirm('Delete this opportunity?')) return;
    try {
      await opportunityApi.deleteOpportunity(id);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const domains = useMemo(() => {
    const s = new Set();
    list.forEach((o) => o.domain && s.add(o.domain));
    return ['', ...[...s].sort()];
  }, [list]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Opportunity board</h1>
        {isAdmin && (
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium"
            onClick={() => {
              setEditOpp(null);
              setModalOpen(true);
            }}
          >
            Create opportunity
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {['all', 'saved', 'applied'].map((t) => (
          <button
            key={t}
            type="button"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize ${
              tab === t ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Domain</label>
          <select
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
          >
            {domains.map((d) => (
              <option key={d || 'all'} value={d}>
                {d || 'All domains'}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Sort</label>
          <select
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="deadline">Deadline soonest</option>
            <option value="stipend">Stipend</option>
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-slate-500 mb-1">Search</label>
          <input
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            placeholder="Title or company"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner className="h-10 w-10" />
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon="💼"
          title="No opportunities"
          message="Try changing filters or check back later."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((o) => (
            <article key={o._id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col hover:shadow-md transition-shadow">
              <div className="flex justify-between gap-2 mb-2">
                <Link to={`/opportunities/${o._id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                  {o.title}
                </Link>
                {o.domain && <Badge>{o.domain}</Badge>}
              </div>
              <p className="text-sm text-slate-500 mb-2">{o.company}</p>
              <p className="text-sm text-slate-600 mb-2">{o.stipend || '—'}</p>
              <p className="text-xs text-amber-700 mt-auto">
                Applies in {formatDistanceToNow(new Date(o.applicationDeadline), { addSuffix: true })}
              </p>
              <p className="text-xs text-slate-400">{format(new Date(o.applicationDeadline), 'PPP')}</p>
              {isAdmin && (
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    className="text-sm text-brand-600"
                    onClick={() => {
                      setEditOpp(o);
                      setModalOpen(true);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="text-sm text-red-600" onClick={() => removeOpp(o._id)}>
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditOpp(null);
        }}
        title={editOpp ? 'Edit opportunity' : 'New opportunity'}
        size="lg"
      >
        <OpportunityForm
          initial={editOpp || undefined}
          onCancel={() => {
            setModalOpen(false);
            setEditOpp(null);
          }}
          onSuccess={() => {
            setModalOpen(false);
            setEditOpp(null);
            load();
          }}
        />
      </Modal>
    </div>
  );
}
