import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as notificationApi from '../api/notification.api.js';
import { useSocket } from './useSocket.js';

export const useNotifications = () => {
  const { socket } = useSocket();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, countRes] = await Promise.all([
        notificationApi.listNotifications(),
        notificationApi.unreadNotificationsCount(),
      ]);
      setItems(listRes.data.notifications || []);
      setUnreadCount(countRes.data.count ?? 0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const onNew = (n) => {
      setItems((prev) => [n, ...prev]);
      setUnreadCount((c) => c + 1);
      toast(n.title, { icon: '🔔' });
    };
    socket.on('new_notification', onNew);
    return () => socket.off('new_notification', onNew);
  }, [socket]);

  const markRead = async (id) => {
    let wasUnread = false;
    setItems((prev) =>
      prev.map((x) => {
        if (x._id === id && !x.isRead) {
          wasUnread = true;
          return { ...x, isRead: true };
        }
        return x;
      })
    );
    await notificationApi.markNotificationRead(id);
    if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await notificationApi.markAllNotificationsRead();
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    setUnreadCount(0);
  };

  return { items, unreadCount, loading, reload: load, markRead, markAllRead };
};
