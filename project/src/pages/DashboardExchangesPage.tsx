import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  ArrowLeftRight, Check, X, Clock, User
} from 'lucide-react';

interface ExchangeRequest {
  id: string;
  bookOfferedTitle: string;
  bookRequestedTitle: string;
  otherUserName: string;
  otherUserAvatar: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
  type: 'incoming' | 'outgoing';
}

export default function DashboardExchangesPage() {
  const { profile } = useAuth();
  const [isAnimated, setIsAnimated] = useState(false);
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [exchanges, setExchanges] = useState<ExchangeRequest[]>([]);

  useEffect(() => {
    setIsAnimated(true);
    // Mock data for demo
    setExchanges([
      {
        id: '1',
        bookOfferedTitle: 'Database System Concepts',
        bookRequestedTitle: 'Advanced Data Structures',
        otherUserName: 'Priya Sharma',
        otherUserAvatar: 'P',
        status: 'pending',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        type: 'incoming'
      },
      {
        id: '2',
        bookOfferedTitle: 'Introduction to Algorithms',
        bookRequestedTitle: 'Computer Organization',
        otherUserName: 'Arjun Mehta',
        otherUserAvatar: 'A',
        status: 'accepted',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        type: 'incoming'
      },
      {
        id: '3',
        bookOfferedTitle: 'Discrete Mathematics',
        bookRequestedTitle: 'Operating Systems',
        otherUserName: 'Rahul Verma',
        otherUserAvatar: 'R',
        status: 'pending',
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
        type: 'outgoing'
      },
      {
        id: '4',
        bookOfferedTitle: 'System Design Handbook',
        bookRequestedTitle: 'Microprocessors and Interfacing',
        otherUserName: 'Neha Singh',
        otherUserAvatar: 'N',
        status: 'declined',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        type: 'outgoing'
      }
    ]);
  }, []);

  const handleAccept = (id: string) => {
    setExchanges(prev => prev.map(ex =>
      ex.id === id ? { ...ex, status: 'accepted' } : ex
    ));
  };

  const handleDecline = (id: string) => {
    setExchanges(prev => prev.map(ex =>
      ex.id === id ? { ...ex, status: 'declined' } : ex
    ));
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
      case 'accepted':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      case 'declined':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const filteredExchanges = exchanges.filter(ex => ex.type === activeTab);

  return (
    <div className={`transition-all duration-500 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Exchange Requests
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your book exchange requests
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-800 animate-fade-in-down" style={{ animationDelay: '100ms' }}>
        {(['incoming', 'outgoing'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-all duration-300 ${
              activeTab === tab
                ? 'border-primary-600 dark:border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            {tab === 'incoming' ? 'Incoming' : 'Outgoing'} ({filteredExchanges.length})
          </button>
        ))}
      </div>

      {/* Empty State */}
      {filteredExchanges.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <div className="mb-4">
            <ArrowLeftRight className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No {activeTab} exchange requests
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {activeTab === 'incoming'
              ? "You don't have any incoming exchange requests yet"
              : 'You haven\'t made any exchange requests yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-4 animate-stagger">
          {filteredExchanges.map((exchange, index) => (
            <div
              key={exchange.id}
              className="glass-card p-6 rounded-2xl hover:shadow-lg transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Left Section - Exchange Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-4">
                    {/* User Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                      {exchange.otherUserAvatar}
                    </div>

                    {/* Exchange Info */}
                    <div className="flex-1 min-w-0">
                      {/* User Name */}
                      <div className="flex items-center gap-2 mb-1">
                        <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {exchange.otherUserName}
                        </p>
                      </div>

                      {/* Exchange Details */}
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2 flex-wrap">
                        <span className="truncate">
                          {exchange.type === 'incoming'
                            ? `Offering: ${exchange.bookOfferedTitle}`
                            : `Requesting: ${exchange.bookRequestedTitle}`}
                        </span>
                        <ArrowLeftRight className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">
                          {exchange.type === 'incoming'
                            ? `Requesting: ${exchange.bookRequestedTitle}`
                            : `For: ${exchange.bookOfferedTitle}`}
                        </span>
                      </div>

                      {/* Status and Time */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(exchange.status)}`}>
                          {exchange.status.charAt(0).toUpperCase() + exchange.status.slice(1)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTime(exchange.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Section - Actions */}
                {exchange.type === 'incoming' && exchange.status === 'pending' && (
                  <div className="flex gap-2 sm:flex-col">
                    <button
                      onClick={() => handleAccept(exchange.id)}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleDecline(exchange.id)}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Decline
                    </button>
                  </div>
                )}

                {exchange.status !== 'pending' && (
                  <div>
                    <span className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${getStatusBadge(exchange.status)}`}>
                      {exchange.status === 'accepted' ? 'Accepted' : 'Declined'}
                    </span>
                  </div>
                )}
              </div>

              {/* Details Divider for Mobile */}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 sm:hidden">
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 mb-1">You'll send</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {exchange.type === 'incoming' ? exchange.bookRequestedTitle : exchange.bookOfferedTitle}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 mb-1">You'll receive</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {exchange.type === 'incoming' ? exchange.bookOfferedTitle : exchange.bookRequestedTitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
