import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as adminApi from '../../api/admin.api.js';
import { Modal } from '../../components/common/Modal.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function PendingContent() {
  const [data, setData] = useState({ opportunities: [], events: [] });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, kind: null, id: null, reason: '' });

  const load = async () => {
    setLoading(true);
    try {
      const { data: d } = await adminApi.pendingContent();
      setData({ opportunities: d.opportunities || [], events: d.events || [] });
    } catch {
      toast.error('Failed to load');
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
      toast.success('Approved');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const approveEv = async (id) => {
    try {
      await adminApi.approveEvent(id);
      toast.success('Approved');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const submitReject = async () => {
    try {
      if (modal.kind === 'opp') await adminApi.rejectOpportunity(modal.id, modal.reason);
      else await adminApi.rejectEvent(modal.id, modal.reason);
      toast.success('Rejected');
      setModal({ open: false, kind: null, id: null, reason: '' });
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

  const empty = data.opportunities.length === 0 && data.events.length === 0;

  return (
    <div className="space-y-6">
      {empty ? (
        <EmptyState icon="✅" title="All caught up" message="No opportunities or events waiting for approval." />
      ) : (
        <>
          <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 className="font-semibold">Pending opportunities</h2>
            {data.opportunities.length === 0 && <p className="text-sm text-slate-500">None</p>}
            {data.opportunities.map((o) => (
              <div key={o._id} className="flex flex-wrap gap-2 justify-between border-b border-slate-50 py-2">
                <div>
                  <div className="font-medium">{o.title}</div>
                  <div className="text-xs text-slate-500">{o.company}</div>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-sm" onClick={() => approveOpp(o._id)}>
                    Approve
                  </button>
                  <button
                    type="button"
                    className="px-3 py-1 rounded-lg border border-red-200 text-red-700 text-sm"
                    onClick={() => setModal({ open: true, kind: 'opp', id: o._id, reason: '' })}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </section>
          <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h2 className="font-semibold">Pending events</h2>
            {data.events.length === 0 && <p className="text-sm text-slate-500">None</p>}
            {data.events.map((ev) => (
              <div key={ev._id} className="flex flex-wrap gap-2 justify-between border-b border-slate-50 py-2">
                <div>
                  <div className="font-medium">{ev.title}</div>
                  <div className="text-xs text-slate-500">{ev.type}</div>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-sm" onClick={() => approveEv(ev._id)}>
                    Approve
                  </button>
                  <button
                    type="button"
                    className="px-3 py-1 rounded-lg border border-red-200 text-red-700 text-sm"
                    onClick={() => setModal({ open: true, kind: 'ev', id: ev._id, reason: '' })}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </section>
        </>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false, kind: null, id: null, reason: '' })} title="Reject reason">
        <textarea
          className="w-full border rounded-lg px-3 py-2 mb-3"
          rows={3}
          value={modal.reason}
          onChange={(e) => setModal((m) => ({ ...m, reason: e.target.value }))}
        />
        <div className="flex justify-end gap-2">
          <button type="button" className="px-3 py-2 rounded-lg border" onClick={() => setModal({ open: false, kind: null, id: null, reason: '' })}>
            Cancel
          </button>
          <button type="button" className="px-3 py-2 rounded-lg bg-red-600 text-white" onClick={submitReject}>
            Reject
          </button>
        </div>
      </Modal>
    </div>
  );
}
