import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, addDays, isWithinInterval } from 'date-fns';
import * as opportunityApi from '../../api/opportunity.api.js';
import * as deadlineApi from '../../api/deadline.api.js';
import * as eventApi from '../../api/event.api.js';
import * as messageApi from '../../api/message.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { Spinner } from '../../components/common/Spinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [opps, setOpps] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [events, setEvents] = useState([]);
  const [msgUnread, setMsgUnread] = useState(0);
  const [activeOppCount, setActiveOppCount] = useState(0);
  const [deadlineWeekCount, setDeadlineWeekCount] = useState(0);
  const [eventUpCount, setEventUpCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const now = new Date();
        const weekEnd = addDays(now, 7);
        const [oRes, dRes, eRes, mRes] = await Promise.all([
          opportunityApi.listOpportunities({ sort: 'deadline' }),
          deadlineApi.listDeadlines(),
          eventApi.listEvents({ status: 'upcoming' }),
          messageApi.unreadCount(),
        ]);
        if (cancelled) return;
        const allOpps = oRes.data.opportunities || [];
        setOpps(allOpps.slice(0, 3));
        setActiveOppCount(allOpps.filter((x) => x.status === 'approved').length);
        const dAll = dRes.data.deadlines || [];
        const upcomingD = dAll.filter(
          (x) =>
            !x.isCompleted &&
            isWithinInterval(new Date(x.dueDate), { start: now, end: weekEnd })
        );
        setDeadlineWeekCount(upcomingD.length);
        setDeadlines(
          dAll
            .filter((x) => !x.isCompleted && new Date(x.dueDate) >= now)
            .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
            .slice(0, 3)
        );
        const evs = (eRes.data.events || [])
          .filter((x) => x.approvalStatus === 'approved' && x.status === 'upcoming')
          .sort((a, b) => new Date(a.date) - new Date(b.date));
        setEventUpCount(evs.length);
        setEvents(evs.slice(0, 3));
        setMsgUnread(mRes.data.count ?? 0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const Card = ({ title, value, tone }) => (
    <div
      className={`rounded-xl p-4 border ${
        tone === 'blue'
          ? 'bg-blue-50 border-blue-100'
          : tone === 'amber'
            ? 'bg-amber-50 border-amber-100'
            : tone === 'purple'
              ? 'bg-violet-50 border-violet-100'
              : 'bg-emerald-50 border-emerald-100'
      }`}
    >
      <div className="text-sm text-slate-600">{title}</div>
      <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
        <p className="text-slate-500">Here is what is happening on campus.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card title="Active opportunities" value={activeOppCount} tone="blue" />
        <Card title="Deadlines (7 days)" value={deadlineWeekCount} tone="amber" />
        <Card title="Upcoming events" value={eventUpCount} tone="purple" />
        <Card title="Unread messages" value={msgUnread} tone="green" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/deadlines"
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
        >
          Add deadline
        </Link>
        <Link
          to="/opportunities"
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50"
        >
          Browse opportunities
        </Link>
        <Link
          to="/events"
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50"
        >
          View events
        </Link>
        <Link
          to="/messages"
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50"
        >
          Open messages
        </Link>
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Recent opportunities</h2>
          <Link to="/opportunities" className="text-sm text-brand-600 hover:underline">
            See all
          </Link>
        </div>
        {opps.length === 0 ? (
          <EmptyState title="No opportunities" message="Check back soon for new postings." />
        ) : (
          <ul className="grid md:grid-cols-3 gap-3">
            {opps.map((o) => (
              <li key={o._id} className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-sm">
                <Link to={`/opportunities/${o._id}`} className="font-semibold text-slate-800 hover:text-brand-700">
                  {o.title}
                </Link>
                <p className="text-sm text-slate-500">{o.company}</p>
                <p className="text-xs text-slate-400 mt-2">
                  Due {format(new Date(o.applicationDeadline), 'MMM d, yyyy')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Upcoming deadlines</h2>
          <Link to="/deadlines" className="text-sm text-brand-600 hover:underline">
            Tracker
          </Link>
        </div>
        {deadlines.length === 0 ? (
          <EmptyState title="No upcoming deadlines" message="Add assignments and exams to stay on track." />
        ) : (
          <ul className="space-y-2">
            {deadlines.map((d) => (
              <li key={d._id} className="flex justify-between bg-white border border-slate-200 rounded-lg px-4 py-3">
                <div>
                  <span className="font-medium text-slate-800">{d.subject}</span>
                  <span className="text-xs text-slate-500 ml-2 uppercase">{d.type}</span>
                </div>
                <span className="text-sm text-slate-600">{format(new Date(d.dueDate), 'MMM d, p')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Upcoming events</h2>
          <Link to="/events" className="text-sm text-brand-600 hover:underline">
            Calendar
          </Link>
        </div>
        {events.length === 0 ? (
          <EmptyState title="No events scheduled" message="Browse workshops and fests on the events page." />
        ) : (
          <ul className="space-y-2">
            {events.map((ev) => (
              <li key={ev._id} className="flex justify-between bg-white border border-slate-200 rounded-lg px-4 py-3">
                <Link to={`/events/${ev._id}`} className="font-medium text-slate-800 hover:text-brand-700">
                  {ev.title}
                </Link>
                <span className="text-sm text-slate-600">{format(new Date(ev.date), 'MMM d')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
