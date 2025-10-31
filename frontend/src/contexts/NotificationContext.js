import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import io from 'socket.io-client';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);
  const { user, getToken } = useAuth();

  // ✅ Kết nối Socket.IO và JOIN ROOM
  useEffect(() => {
    if (!user?.id) {
      console.log('[Notification] No user ID, skipping socket connection');
      return;
    }

    console.log('[Notification] ====================================');
    console.log('[Notification] Initializing socket for user:', user.id);
    console.log('[Notification] ====================================');

    const newSocket = io('http://localhost:5000', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    newSocket.on('connect', () => {
      console.log('[Notification] Socket connected:', newSocket.id);
      newSocket.emit('join_user_room', user.id); // Tham gia room của user
    });

    // ✅ Lắng nghe event join confirmation từ backend
    newSocket.on('joined_room', (data) => {
      console.log('[Notification] ✅✅✅ CONFIRMED JOINED ROOM:', data);
      console.log('[Notification] User', user.id, 'is now listening for notifications in room:', data.room);
    });

    // Lắng nghe thông báo mới
    newSocket.on('new_notification', (notification) => {
      console.log('[Notification] ====================================');
      console.log('[Notification] 📩 RECEIVED NEW NOTIFICATION EVENT');
      console.log('[Notification] Notification data:', notification);
      console.log('[Notification] ====================================');
      
      if (!notification || !notification.id) {
        console.error('[Notification] ❌ Invalid notification data:', notification);
        return;
      }

      setNotifications(prev => {
        const exists = prev.some(n => n.id === notification.id);
        if (exists) {
          console.log('[Notification] ⚠️ Notification already exists, skipping');
          return prev;
        }
        console.log('[Notification] ✅ Adding notification to list');
        return [notification, ...prev];
      });
      
      setUnreadCount(prev => prev + 1);
      
      // Browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Phú Yên Travel', {
          body: notification.message,
          icon: '/logo1.png',
          badge: '/logo1.png',
          tag: `notification-${notification.id}`,
          requireInteraction: false
        });
      }
      
      playNotificationSound();
    });

    newSocket.on('connect_error', (error) => {
      console.error('[Notification] ❌ Connection error:', error);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('[Notification] ❌ Disconnected:', reason);
    });

    setSocket(newSocket);

    return () => {
      console.log('[Notification] Cleaning up socket');
      newSocket.disconnect();
    };
  }, [user?.id]);

  // ✅ Phát âm thanh thông báo
  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);

      console.log('[Notification] 🔊 Sound played');
    } catch (error) {
      console.log('[Notification] Cannot play sound:', error);
    }
  };

  // ✅ Xin quyền browser notification
  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      console.log('[Notification] Permission:', permission);
    }
  };

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const token = getToken();
      const response = await axios.get('http://localhost:5000/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        console.log('[Notification] Fetched notifications:', response.data.notifications.length);
        setNotifications(response.data.notifications);
        
        const unread = response.data.notifications.filter(n => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('[Notification] Error fetching:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id, getToken]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (notificationId) => {
    try {
      const token = getToken();
      const response = await axios.put(
        `http://localhost:5000/api/notifications/${notificationId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotifications(prev =>
          prev.map(n =>
            n.id === notificationId ? { ...n, is_read: true } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('[Notification] Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = getToken();
      const response = await axios.put(
        'http://localhost:5000/api/notifications/mark-all-read',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotifications(prev =>
          prev.map(n => ({ ...n, is_read: true }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('[Notification] Error marking all as read:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      const token = getToken();
      const response = await axios.delete(
        `http://localhost:5000/api/notifications/${notificationId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        const notification = notifications.find(n => n.id === notificationId);
        if (notification && !notification.is_read) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
      }
    } catch (error) {
      console.error('[Notification] Error deleting:', error);
    }
  };

  const value = {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshNotifications: fetchNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};