import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Bell, Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import './NotificationBell.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

const NotificationBell = () => {
  const { user, token } = useAuth();
  const userId = user && user._id;
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [markingReadId, setMarkingReadId] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const unreadCount = notifications.filter(notification => !notification.isRead).length;

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      setLoadError(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setLoadError(false);

    api.get('/platform-messages')
      .then(response => {
        if (active) {
          setNotifications(current => {
            const currentById = new Map(current.map(notification => [notification._id, notification]));
            const fetched = response.data.map(notification => {
              const liveNotification = currentById.get(notification._id);
              return liveNotification
                ? { ...notification, isRead: notification.isRead || liveNotification.isRead }
                : notification;
            });
            const liveOnly = current.filter(notification => (
              !response.data.some(item => item._id === notification._id)
            ));
            return [...liveOnly, ...fetched];
          });
        }
      })
      .catch(error => {
        console.error('Failed to load platform notifications:', error);
        if (active) {
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    const socket = io(`${SOCKET_URL}/notifications`, {
      auth: { token }
    });

    socket.on('platformMessage', notification => {
      if (!active) return;
      setNotifications(current => {
        const existing = current.find(item => item._id === notification._id);
        if (existing) return current;
        return [{ ...notification, isRead: false }, ...current];
      });
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [userId, token]);

  const markAsRead = async (notificationId) => {
    setMarkingReadId(notificationId);
    try {
      await api.post(`/platform-messages/${notificationId}/read`);
      setNotifications(current => current.map(notification => (
        notification._id === notificationId
          ? { ...notification, isRead: true }
          : notification
      )));
    } catch (error) {
      console.error('Failed to mark platform notification as read:', error);
      toast.error(error.response?.data?.message || 'Could not mark notification as read.');
    } finally {
      setMarkingReadId(null);
    }
  };

  if (!userId) return null;

  return (
    <div className="notification-bell">
      <button
        type="button"
        className="notification-bell-button"
        onClick={() => setOpen(current => !current)}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <Bell aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="notification-count" aria-hidden="true">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section className="notification-panel" role="dialog" aria-label="Platform notifications">
          <div className="notification-panel-header">
            <div>
              <h2>Notifications</h2>
              <p>{unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}</p>
            </div>
            {unreadCount > 0 && <span className="notification-unread-dot" aria-hidden="true" />}
          </div>

          <div className="notification-list" aria-live="polite">
            {loading && notifications.length === 0 ? (
              <div className="notification-state">
                <Loader2 className="notification-spinner" aria-hidden="true" />
                <span>Loading notifications…</span>
              </div>
            ) : loadError && notifications.length === 0 ? (
              <div className="notification-state notification-error">
                Could not load notifications. Please try again later.
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-state">
                <Bell aria-hidden="true" />
                <span>No platform notifications yet.</span>
              </div>
            ) : (
              notifications.map(notification => (
                <article
                  className={`notification-item${notification.isRead ? '' : ' notification-item-unread'}`}
                  key={notification._id}
                >
                  <div className="notification-item-heading">
                    <h3>{notification.title}</h3>
                    {!notification.isRead && <span className="notification-item-dot" aria-label="Unread" />}
                  </div>
                  <p className="notification-item-message">{notification.message}</p>
                  <div className="notification-item-footer">
                    <time dateTime={notification.createdAt}>
                      {new Date(notification.createdAt).toLocaleString()}
                    </time>
                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(notification._id)}
                        disabled={markingReadId === notification._id}
                      >
                        {markingReadId === notification._id
                          ? <Loader2 className="notification-spinner" aria-label="Marking as read" />
                          : <><Check aria-hidden="true" /> Mark as read</>}
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default NotificationBell;
