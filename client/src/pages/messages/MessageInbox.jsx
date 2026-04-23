import { useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useMatch, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import * as messageApi from '../../api/message.api.js';
import * as userApi from '../../api/user.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSocket } from '../../hooks/useSocket.js';
import { assetUrl } from '../../utils/assets.js';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function MessageInbox() {
  const match = useMatch('/messages/:userId');
  const userId = match?.params?.userId;
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [typingFrom, setTypingFrom] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await messageApi.conversations();
      setConversations(data.conversations || []);
    } catch {
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => load();
    const onTyping = (p) => {
      if (p?.userId && userId && p.userId === userId) setTypingFrom(p);
    };
    const onStop = (p) => {
      if (p?.userId === userId || !p?.userId) setTypingFrom(null);
    };
    socket.on('new_message', onNew);
    socket.on('typing', onTyping);
    socket.on('stop_typing', onStop);
    return () => {
      socket.off('new_message', onNew);
      socket.off('typing', onTyping);
      socket.off('stop_typing', onStop);
    };
  }, [socket, load, userId]);

  const searchUsers = async (q) => {
    setSearch(q);
    if (!q.trim()) {
      setResults([]);
      return;
    }
    try {
      const { data } = await userApi.searchUsers(q);
      setResults(data.users || []);
    } catch {
      setResults([]);
    }
  };

  const pickUser = (u) => {
    setSearch('');
    setResults([]);
    navigate(`/messages/${u._id}`);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Messages</h1>
      <div className="flex flex-col lg:flex-row gap-4 min-h-[480px]">
        <div className="lg:w-80 flex-shrink-0 bg-white border border-slate-200 rounded-xl flex flex-col">
          <div className="p-3 border-b border-slate-100">
            <input
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              placeholder="Search people to message…"
              value={search}
              onChange={(e) => searchUsers(e.target.value)}
            />
            {results.length > 0 && (
              <ul className="mt-2 max-h-40 overflow-y-auto border border-slate-100 rounded-lg divide-y">
                {results.map((u) => (
                  <li key={u._id}>
                    <button type="button" className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50" onClick={() => pickUser(u)}>
                      {u.name} <span className="text-slate-400 text-xs">{u.email}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-8">
                <Spinner className="h-8 w-8" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-4">
                <EmptyState icon="💬" title="No conversations" message="Search for a classmate to start chatting." />
              </div>
            ) : (
              <ul>
                {conversations.map((c) => {
                  const other = c.user;
                  if (!other) return null;
                  const active = userId === other._id;
                  const unread = c.unreadCount > 0;
                  const lm = c.lastMessage;
                  return (
                    <li key={other._id}>
                      <Link
                        to={`/messages/${other._id}`}
                        className={`flex gap-2 px-3 py-2 border-b border-slate-50 hover:bg-slate-50 ${active ? 'bg-blue-50' : ''}`}
                      >
                        {other.profilePic ? (
                          <img src={assetUrl(other.profilePic)} alt="" className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <span className="h-10 w-10 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-semibold">
                            {other.name?.[0]?.toUpperCase()}
                          </span>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-medium text-slate-800 truncate">{other.name}</span>
                            {unread && <span className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />}
                          </div>
                          <p className="text-xs text-slate-500 truncate">{lm?.content}</p>
                          <p className="text-[10px] text-slate-400">
                            {lm?.createdAt ? formatDistanceToNow(new Date(lm.createdAt), { addSuffix: true }) : ''}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
        <div className="flex-1 bg-white border border-slate-200 rounded-xl min-h-[400px] flex flex-col">
          {userId ? (
            <Outlet context={{ typingFrom }} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm p-6">
              Select a conversation or search for someone new.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
