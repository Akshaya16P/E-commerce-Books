import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { supabase } from '../lib/supabase';
import { fetchTransactions, formatRelativeTime } from '../lib/hooks';
import type { Transaction } from '../lib/types';
import {
  ArrowLeftRight, Check, X, Clock, User, AlertCircle, Loader
} from 'lucide-react';

export default function DashboardExchangesPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [isAnimated, setIsAnimated] = useState(false);
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [exchanges, setExchanges] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsAnimated(true);
  }, []);

  useEffect(() => {
    const loadExchanges = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        setError(null);
        const transactions = await fetchTransactions(user.id);
        const exchangeTransactions = transactions.filter(t => t.transaction_type === 'exchange');
        setExchanges(exchangeTransactions);
      } catch (err) {
        console.error('Failed to load exchanges:', err);
        setError('Failed to load exchange requests');
      } finally {
        setIsLoading(false);
      }
    };

    loadExchanges();
  }, [user?.id]);

  const handleStatusChange = async (id: string, newStatus: 'confirmed' | 'cancelled') => {
    setIsProcessing(id);
    try {
      const { error: err } = await supabase
        .from('transactions')
        .update({ status: newStatus })
        .eq('id', id);

      if (err) throw err;

      setExchanges(prev => prev.map(ex =>
        ex.id === id ? { ...ex, status: newStatus as any } : ex
      ));
      addToast('success', newStatus === 'confirmed' ? 'Exchange accepted' : 'Exchange declined');
    } catch (err) {
      console.error('Failed to update exchange:', err);
      addToast('error', 'Failed to update exchange');
    } finally {
      setIsProcessing(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
      case 'confirmed':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      case 'cancelled':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const filteredExchanges = exchanges.filter(ex => {
    if (activeTab === 'incoming') {
      return ex.seller_id === user?.id;
    } else {
      return ex.buyer_id === user?.id;
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading exchanges...</p>
        </div>
      </div>
    );
  }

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
        {error && (
          <div className="mt-4 flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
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
                      {activeTab === 'incoming'
                        ? (exchange.buyer?.full_name || 'User')[0]
                        : (exchange.seller?.full_name || 'User')[0]}
                    </div>

                    {/* Exchange Info */}
                    <div className="flex-1 min-w-0">
                      {/* User Name */}
                      <div className="flex items-center gap-2 mb-1">
                        <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {activeTab === 'incoming'
                            ? exchange.buyer?.full_name || 'Unknown User'
                            : exchange.seller?.full_name || 'Unknown User'}
                        </p>
                      </div>

                      {/* Exchange Details */}
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2 flex-wrap">
                        <span className="truncate">
                          {activeTab === 'incoming'
                            ? `Offering: ${exchange.book?.title || 'Unknown Book'}`
                            : `Requesting: ${exchange.book?.title || 'Unknown Book'}`}
                        </span>
                        <ArrowLeftRight className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">
                          {activeTab === 'incoming'
                            ? 'Requesting: Your Book'
                            : 'For: Seller\'s Book'}
                        </span>
                      </div>

                      {/* Status and Time */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(exchange.status)}`}>
                          {exchange.status.charAt(0).toUpperCase() + exchange.status.slice(1)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                          <Clock className="w-3.5 h-3.5" />
                          {formatRelativeTime(exchange.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Section - Actions */}
                {activeTab === 'incoming' && exchange.status === 'pending' && (
                  <div className="flex gap-2 sm:flex-col">
                    <button
                      onClick={() => handleStatusChange(exchange.id, 'confirmed')}
                      disabled={isProcessing === exchange.id}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isProcessing === exchange.id ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      {isProcessing === exchange.id ? 'Processing...' : 'Accept'}
                    </button>
                    <button
                      onClick={() => handleStatusChange(exchange.id, 'cancelled')}
                      disabled={isProcessing === exchange.id}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isProcessing === exchange.id ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <X className="w-4 h-4" />
                      )}
                      {isProcessing === exchange.id ? 'Processing...' : 'Decline'}
                    </button>
                  </div>
                )}

                {exchange.status !== 'pending' && (
                  <div>
                    <span className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${getStatusBadge(exchange.status)}`}>
                      {exchange.status === 'confirmed' ? 'Accepted' : exchange.status === 'cancelled' ? 'Declined' : exchange.status}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
