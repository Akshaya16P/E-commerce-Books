import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageCircle,
  BookMarked,
  Reply,
  ArrowLeftRight,
  CheckCircle,
  Star,
  Info,
  Bell,
  Check,
  Loader,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead, formatRelativeTime } from '../lib/hooks';
import { useToast } from '../lib/toast';
import type { Notification } from '../lib/types';

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  useEffect(() => {
    if (!user?.id) return;
    loadNotifications();
  }, [user?.id]);

  const loadNotifications = async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications(user.id);
      setNotifications(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!user?.id) return;
    try {
      await markAllNotificationsRead(user.id);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      addToast('success', 'All notifications marked as read');
    } catch (err) {
      addToast('error', 'Failed to mark notifications as read');
      console.error('Error marking all as read:', err);
    }
  };

  const handleNotificationClick = async (notif: Notification) => {
    if (!notif.is_read) {
      try {
        await markNotificationRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
        );
      } catch (err) {
        console.error('Error marking notification as read:', err);
      }
    }

    // Navigate based on reference type
    if (notif.reference_id && notif.reference_type) {
      navigateToReference(notif.reference_type, notif.reference_id);
    }
  };

  const navigateToReference = (type: string, id: string) => {
    switch (type) {
      case 'book':
        navigate(`/book/${id}`);
        break;
      case 'conversation':
        navigate(`/messages?conversation=${id}`);
        break;
      case 'request':
        navigate(`/requests/${id}`);
        break;
      case 'transaction':
        navigate(`/dashboard/transactions?id=${id}`);
        break;
      case 'review':
        navigate(`/profile?reviews=true`);
        break;
      default:
        break;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="w-5 h-5" />;
      case 'book_match':
        return <BookMarked className="w-5 h-5" />;
      case 'request_response':
        return <Reply className="w-5 h-5" />;
      case 'exchange_accepted':
        return <ArrowLeftRight className="w-5 h-5" />;
      case 'book_sold':
        return <CheckCircle className="w-5 h-5" />;
      case 'review_received':
        return <Star className="w-5 h-5" />;
      case 'info':
        return <Info className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'message':
        return 'text-blue-500 bg-blue-500/10';
      case 'book_match':
        return 'text-green-500 bg-green-500/10';
      case 'request_response':
        return 'text-indigo-500 bg-indigo-500/10';
      case 'exchange_accepted':
        return 'text-emerald-500 bg-emerald-500/10';
      case 'book_sold':
        return 'text-green-500 bg-green-500/10';
      case 'review_received':
        return 'text-yellow-500 bg-yellow-500/10';
      case 'info':
        return 'text-gray-500 bg-gray-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
    }
  };

  const filterNotifications = () => {
    if (selectedFilter === 'all') return notifications;
    return notifications.filter((n) => n.type === selectedFilter);
  };

  const groupNotificationsByTime = (notifs: Notification[]) => {
    const groups: { [key: string]: Notification[] } = {
      today: [],
      yesterday: [],
      thisWeek: [],
      earlier: [],
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    notifs.forEach((notif) => {
      const notifDate = new Date(notif.created_at);
      const notifDateOnly = new Date(
        notifDate.getFullYear(),
        notifDate.getMonth(),
        notifDate.getDate()
      );

      if (notifDateOnly.getTime() === today.getTime()) {
        groups.today.push(notif);
      } else if (notifDateOnly.getTime() === yesterday.getTime()) {
        groups.yesterday.push(notif);
      } else if (notifDateOnly.getTime() > weekAgo.getTime()) {
        groups.thisWeek.push(notif);
      } else {
        groups.earlier.push(notif);
      }
    });

    return groups;
  };

  const filtered = filterNotifications();
  const grouped = groupNotificationsByTime(filtered);

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'message', label: 'Messages' },
    { id: 'book_match', label: 'Book Matches' },
    { id: 'exchange_accepted', label: 'Exchanges' },
    { id: 'review_received', label: 'Reviews' },
    { id: 'info', label: 'System' },
  ];

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-slate-700/50 dark:border-gray-700/50 bg-slate-900/95 dark:bg-gray-900/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/20">
                <Bell className="w-6 h-6 text-indigo-400" />
              </div>
              <h1 className="text-3xl font-bold text-white">Notifications</h1>
              {unreadCount > 0 && (
                <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-medium">
                  {unreadCount} new
                </span>
              )}
            </div>
            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || loading}
              className="text-sm font-medium text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Mark all as read
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                  selectedFilter === filter.id
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
            <p className="text-slate-300">Loading notifications...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="p-4 bg-red-500/10 rounded-full mb-4">
              <AlertCircle className="w-12 h-12 text-red-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-300 mb-2">Error loading notifications</h2>
            <p className="text-slate-400 mb-4">{error}</p>
            <button
              onClick={loadNotifications}
              className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors"
            >
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="p-4 bg-slate-700/50 rounded-full mb-4">
              <Bell className="w-12 h-12 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-300 mb-2">No notifications</h2>
            <p className="text-slate-400">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.today.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Today</h2>
                <div className="space-y-3">
                  {grouped.today.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onClick={() => handleNotificationClick(notif)}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                    />
                  ))}
                </div>
              </div>
            )}

            {grouped.yesterday.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Yesterday</h2>
                <div className="space-y-3">
                  {grouped.yesterday.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onClick={() => handleNotificationClick(notif)}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                    />
                  ))}
                </div>
              </div>
            )}

            {grouped.thisWeek.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Earlier This Week</h2>
                <div className="space-y-3">
                  {grouped.thisWeek.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onClick={() => handleNotificationClick(notif)}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                    />
                  ))}
                </div>
              </div>
            )}

            {grouped.earlier.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Earlier</h2>
                <div className="space-y-3">
                  {grouped.earlier.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onClick={() => handleNotificationClick(notif)}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface NotificationCardProps {
  notification: Notification;
  onClick: () => void;
  getIcon: (type: string) => React.ReactNode;
  getIconColor: (type: string) => string;
}

const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onClick,
  getIcon,
  getIconColor,
}) => {
  return (
    <div
      onClick={onClick}
      className={`group relative flex gap-4 p-4 rounded-xl backdrop-blur-sm border transition-all cursor-pointer ${
        notification.is_read
          ? 'bg-slate-800/40 border-slate-700/30 hover:bg-slate-800/60 hover:border-slate-600/50'
          : 'bg-slate-800/80 border-slate-600/50 hover:bg-slate-800 hover:border-indigo-500/50'
      }`}
    >
      {!notification.is_read && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
      )}

      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getIconColor(notification.type)}`}>
        {getIcon(notification.type)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-1">
          <p className={`font-medium leading-tight ${notification.is_read ? 'text-slate-300' : 'text-white font-semibold'}`}>
            {notification.title}
          </p>
          <span className="text-xs text-slate-400 flex-shrink-0 whitespace-nowrap">
            {formatRelativeTime(notification.created_at)}
          </span>
        </div>

        {notification.content && <p className="text-sm text-slate-400">{notification.content}</p>}
      </div>
    </div>
  );
};

export default NotificationsPage;
