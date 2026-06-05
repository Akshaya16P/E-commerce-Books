import React, { useState } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Notification {
  id: string;
  type: 'message' | 'bookMatch' | 'requestResponse' | 'exchangeAccepted' | 'bookSold' | 'reviewReceived' | 'system';
  title: string;
  description: string;
  timestamp: Date;
  isRead: boolean;
  referenceLink?: string;
  referenceText?: string;
}

const NotificationsPage: React.FC = () => {
  const { user } = useAuth();

  // Mock notifications
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'message',
      title: 'Priya Sharma sent you a message',
      description: "about 'DBMS'",
      timestamp: new Date(Date.now() - 5 * 60000),
      isRead: false,
      referenceText: 'View Message',
      referenceLink: '#',
    },
    {
      id: '2',
      type: 'bookMatch',
      title: "A new 'Computer Networks' book is available",
      description: 'matching your request!',
      timestamp: new Date(Date.now() - 60 * 60000),
      isRead: false,
      referenceText: 'View Book',
      referenceLink: '#',
    },
    {
      id: '3',
      type: 'requestResponse',
      title: 'Arjun Mehta responded to your book request',
      description: "for 'DAA'",
      timestamp: new Date(Date.now() - 3 * 60 * 60000),
      isRead: false,
      referenceText: 'View Request',
      referenceLink: '#',
    },
    {
      id: '4',
      type: 'exchangeAccepted',
      title: 'Vikram Singh accepted your exchange request!',
      description: '',
      timestamp: new Date(Date.now() - 5 * 60 * 60000),
      isRead: false,
      referenceText: 'View Exchange',
      referenceLink: '#',
    },
    {
      id: '5',
      type: 'bookSold',
      title: "Your book 'Operating Systems' has been sold!",
      description: '',
      timestamp: new Date(Date.now() - 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Details',
      referenceLink: '#',
    },
    {
      id: '6',
      type: 'reviewReceived',
      title: 'Sneha Patel left a 5-star review!',
      description: '',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Review',
      referenceLink: '#',
    },
    {
      id: '7',
      type: 'system',
      title: "Your listing 'Java Complete Reference' was approved",
      description: '',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Listing',
      referenceLink: '#',
    },
    {
      id: '8',
      type: 'message',
      title: 'Rohan Kumar sent you a message',
      description: "about 'Data Structures'",
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Message',
      referenceLink: '#',
    },
    {
      id: '9',
      type: 'bookMatch',
      title: "A new 'Algorithms' book is available",
      description: 'matching your request!',
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Book',
      referenceLink: '#',
    },
    {
      id: '10',
      type: 'exchangeAccepted',
      title: 'Neha Singh accepted your exchange request!',
      description: '',
      timestamp: new Date(Date.now() - 6 * 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Exchange',
      referenceLink: '#',
    },
    {
      id: '11',
      type: 'requestResponse',
      title: 'Amit Patel responded to your book request',
      description: "for 'System Design'",
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Request',
      referenceLink: '#',
    },
    {
      id: '12',
      type: 'system',
      title: "Your listing 'Python for Data Science' was approved",
      description: '',
      timestamp: new Date(Date.now() - 8 * 24 * 60 * 60000),
      isRead: true,
      referenceText: 'View Listing',
      referenceLink: '#',
    },
  ]);

  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="w-5 h-5" />;
      case 'bookMatch':
        return <BookMarked className="w-5 h-5" />;
      case 'requestResponse':
        return <Reply className="w-5 h-5" />;
      case 'exchangeAccepted':
        return <ArrowLeftRight className="w-5 h-5" />;
      case 'bookSold':
        return <CheckCircle className="w-5 h-5" />;
      case 'reviewReceived':
        return <Star className="w-5 h-5" />;
      case 'system':
        return <Info className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'message':
        return 'text-blue-500 bg-blue-500/10';
      case 'bookMatch':
        return 'text-green-500 bg-green-500/10';
      case 'requestResponse':
        return 'text-indigo-500 bg-indigo-500/10';
      case 'exchangeAccepted':
        return 'text-green-500 bg-green-500/10';
      case 'bookSold':
        return 'text-green-500 bg-green-500/10';
      case 'reviewReceived':
        return 'text-yellow-500 bg-yellow-500/10';
      case 'system':
        return 'text-gray-500 bg-gray-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
    }
  };

  const filterNotifications = () => {
    if (selectedFilter === 'all') return notifications;
    return notifications.filter((n) => n.type === selectedFilter);
  };

  const getRelativeTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return '1d ago';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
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
      const notifDate = new Date(notif.timestamp.getFullYear(), notif.timestamp.getMonth(), notif.timestamp.getDate());

      if (notifDate.getTime() === today.getTime()) {
        groups.today.push(notif);
      } else if (notifDate.getTime() === yesterday.getTime()) {
        groups.yesterday.push(notif);
      } else if (notifDate.getTime() > weekAgo.getTime()) {
        groups.thisWeek.push(notif);
      } else {
        groups.earlier.push(notif);
      }
    });

    return groups;
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const filtered = filterNotifications();
  const grouped = groupNotificationsByTime(filtered);

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'message', label: 'Messages' },
    { id: 'bookMatch', label: 'Book Matches' },
    { id: 'exchangeAccepted', label: 'Exchanges' },
    { id: 'reviewReceived', label: 'Reviews' },
    { id: 'system', label: 'System' },
  ];

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-slate-700/50 bg-slate-900/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/20 rounded-lg">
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
              onClick={markAllAsRead}
              className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-2"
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
        {filtered.length === 0 ? (
          // Empty State
          <div className="flex flex-col items-center justify-center py-16">
            <div className="p-4 bg-slate-700/50 rounded-full mb-4">
              <Bell className="w-12 h-12 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-300 mb-2">No notifications</h2>
            <p className="text-slate-400">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Today */}
            {grouped.today.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Today</h2>
                <div className="space-y-3">
                  {grouped.today.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onMarkAsRead={markAsRead}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                      getRelativeTime={getRelativeTime}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Yesterday */}
            {grouped.yesterday.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Yesterday</h2>
                <div className="space-y-3">
                  {grouped.yesterday.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onMarkAsRead={markAsRead}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                      getRelativeTime={getRelativeTime}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* This Week */}
            {grouped.thisWeek.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Earlier This Week</h2>
                <div className="space-y-3">
                  {grouped.thisWeek.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onMarkAsRead={markAsRead}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                      getRelativeTime={getRelativeTime}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Earlier */}
            {grouped.earlier.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Earlier</h2>
                <div className="space-y-3">
                  {grouped.earlier.map((notif) => (
                    <NotificationCard
                      key={notif.id}
                      notification={notif}
                      onMarkAsRead={markAsRead}
                      getIcon={getNotificationIcon}
                      getIconColor={getIconColor}
                      getRelativeTime={getRelativeTime}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Load More Button */}
            {filtered.length > 0 && (
              <div className="pt-4 text-center">
                <button className="px-6 py-2 bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg font-medium transition-all">
                  Load More
                </button>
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
  onMarkAsRead: (id: string) => void;
  getIcon: (type: string) => React.ReactNode;
  getIconColor: (type: string) => string;
  getRelativeTime: (date: Date) => string;
}

const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onMarkAsRead,
  getIcon,
  getIconColor,
  getRelativeTime,
}) => {
  const handleClick = () => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`group relative flex gap-4 p-4 rounded-xl backdrop-blur-sm border transition-all cursor-pointer ${
        notification.isRead
          ? 'bg-slate-800/40 border-slate-700/30 hover:bg-slate-800/60 hover:border-slate-600/50'
          : 'bg-slate-800/80 border-slate-600/50 hover:bg-slate-800 hover:border-indigo-500/50'
      }`}
    >
      {/* Unread Indicator */}
      {!notification.isRead && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
      )}

      {/* Icon Container */}
      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getIconColor(notification.type)}`}>
        {getIcon(notification.type)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-1">
          <p className={`font-medium leading-tight ${notification.isRead ? 'text-slate-300' : 'text-white font-semibold'}`}>
            {notification.title}
          </p>
          <span className="text-xs text-slate-400 flex-shrink-0 whitespace-nowrap">
            {getRelativeTime(notification.timestamp)}
          </span>
        </div>

        {notification.description && <p className="text-sm text-slate-400 mb-2">{notification.description}</p>}

        {notification.referenceText && (
          <a
            href={notification.referenceLink}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            {notification.referenceText} →
          </a>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
