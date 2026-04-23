import { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import * as messageApi from '../../api/message.api.js';
import * as userApi from '../../api/user.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSocket } from '../../hooks/useSocket.js';
import { assetUrl } from '../../utils/assets.js';
import { Spinner } from '../../components/common/Spinner.jsx';

export default function MessageThread() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const outlet = useOutletContext() || {};
  const [messages, setMessages] = useState([]);
  const [other, setOther] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await messageApi.thread(userId);
      setMessages(data.messages || []);
      const first = data.messages?.[0];
      let o = null;
      if (first) {
        o = String(first.sender?._id || first.sender) === userId ? first.sender : first.receiver;
      }
      if (!o) {
        try {
          const uRes = await userApi.getUser(userId);
          o = uRes.data.user;
        } catch {
          o = null;
        }
      }
      setOther(o);
      await messageApi.markRead(userId);
    } catch {
      toast.error('Could not load thread');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;
    const onNew = (msg) => {
      const pair =
        (msg.sender?._id === userId && msg.receiver?._id === user?._id) ||
        (msg.receiver?._id === userId && msg.sender?._id === user?._id);
      if (pair) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
        if (msg.sender?._id === userId) {
          messageApi.markRead(userId).catch(() => {});
        }
      }
    };
    const onRead = () => load();
    socket.on('new_message', onNew);
    socket.on('read_receipt', onRead);
    return () => {
      socket.off('new_message', onNew);
      socket.off('read_receipt', onRead);
    };
  }, [socket, userId, user?._id, load]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const content = text.trim();
    setText('');
    try {
      if (socket?.connected) {
        socket.emit('send_message', { receiverId: userId, content }, (res) => {
          if (!res?.success) {
            toast.error(res?.message || 'Send failed');
          }
        });
      } else {
        await messageApi.sendMessage({ receiverId: userId, content });
      }
      socket?.emit('stop_typing', { receiverId: userId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Send failed');
    } finally {
      setSending(false);
    }
  };

  const onChangeText = (v) => {
    setText(v);
    if (!socket) return;
    socket.emit('typing', { receiverId: userId });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => socket.emit('stop_typing', { receiverId: userId }), 1200);
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        {other?.profilePic ? (
          <img src={assetUrl(other.profilePic)} alt="" className="h-9 w-9 rounded-full object-cover" />
        ) : (
          <span className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center text-sm font-semibold">
            {other?.name?.[0] || '?'}
          </span>
        )}
        <div>
          <div className="font-semibold text-slate-800">{other?.name || 'User'}</div>
          {outlet.typingFrom?.userId === userId && (
            <div className="text-xs text-slate-500">{outlet.typingFrom?.name} is typing…</div>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50">
        {messages.map((m) => {
          const mine = String(m.sender?._id || m.sender) === String(user?._id);
          return (
            <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                  mine ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-white border border-slate-200 rounded-bl-sm'
                }`}
              >
                <p>{m.content}</p>
                <p className={`text-[10px] mt-1 ${mine ? 'text-blue-100' : 'text-slate-400'}`}>
                  {format(new Date(m.createdAt), 'p')}
                  {mine && m.isRead && ' · Read'}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={send} className="p-3 border-t border-slate-100 flex gap-2 bg-white rounded-b-xl">
        <input
          className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm"
          placeholder="Type a message…"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
        />
        <button
          type="submit"
          disabled={sending}
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </div>
  );
}
