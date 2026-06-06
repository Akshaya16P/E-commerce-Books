import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { fetchTransactions, formatPrice, formatRelativeTime } from '../lib/hooks';
import type { Transaction } from '../lib/types';
import {
  Receipt, ShoppingCart, TrendingUp, Calendar, CheckCircle, Clock, XCircle, AlertCircle
} from 'lucide-react';

export default function DashboardTransactionsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [isAnimated, setIsAnimated] = useState(false);
  const [activeTab, setActiveTab] = useState<'purchases' | 'sales'>('purchases');
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsAnimated(true);
  }, []);

  useEffect(() => {
    const loadTransactions = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        setError(null);
        const transactions = await fetchTransactions(user.id);
        setAllTransactions(transactions);
      } catch (err) {
        console.error('Failed to load transactions:', err);
        setError('Failed to load transactions');
      } finally {
        setIsLoading(false);
      }
    };

    loadTransactions();
  }, [user?.id]);

  const filteredTransactions = allTransactions.filter(t => {
    if (activeTab === 'purchases') {
      return t.buyer_id === user?.id && t.transaction_type === 'sale';
    } else {
      return t.seller_id === user?.id && t.transaction_type === 'sale';
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
      case 'cancelled':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  // Calculate totals
  const totalAmount = filteredTransactions.reduce((sum, t) => sum + t.amount, 0);
  const completedAmount = filteredTransactions
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  const pendingAmount = filteredTransactions
    .filter(t => t.status === 'pending')
    .reduce((sum, t) => sum + t.amount, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`transition-all duration-500 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Transactions
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track your purchases and sales
        </p>
        {error && (
          <div className="mt-4 flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 animate-stagger">
        {/* Total Amount */}
        <div className="glass-card p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total {activeTab === 'purchases' ? 'Spent' : 'Earned'}
            </p>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
            {formatPrice(totalAmount)}
          </h3>
        </div>

        {/* Completed Amount */}
        <div className="glass-card p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Completed
            </p>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
            {formatPrice(completedAmount)}
          </h3>
        </div>

        {/* Pending Amount */}
        <div className="glass-card p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Pending
            </p>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
            {formatPrice(pendingAmount)}
          </h3>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-800 animate-fade-in-down" style={{ animationDelay: '100ms' }}>
        {(['purchases', 'sales'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-all duration-300 ${
              activeTab === tab
                ? 'border-primary-600 dark:border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            {tab === 'purchases' ? 'Purchases' : 'Sales'} ({filteredTransactions.length})
          </button>
        ))}
      </div>

      {/* Empty State */}
      {filteredTransactions.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <div className="mb-4">
            <ShoppingCart className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No {activeTab} yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {activeTab === 'purchases'
              ? 'You haven\'t made any purchases yet'
              : 'You haven\'t made any sales yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-3 animate-stagger">
          {filteredTransactions.map((transaction, index) => (
            <div
              key={transaction.id}
              className="glass-card p-6 rounded-2xl hover:shadow-lg transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Left Section */}
                <div className="flex items-start gap-4 flex-1">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {getStatusIcon(transaction.status)}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {transaction.book?.title || 'Unknown Book'}
                    </h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatRelativeTime(transaction.created_at)}
                      </span>
                      <span className="text-gray-300 dark:text-gray-600">•</span>
                      <span>
                        {activeTab === 'purchases'
                          ? `from ${transaction.seller?.full_name || 'Unknown'}`
                          : `to ${transaction.buyer?.full_name || 'Unknown'}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Section */}
                <div className="flex items-end justify-between sm:flex-col sm:items-end gap-2">
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${
                      activeTab === 'purchases'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-green-600 dark:text-green-400'
                    }`}>
                      {activeTab === 'purchases' ? '-' : '+'}${formatPrice(transaction.amount)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(transaction.status)}`}>
                    {transaction.status === 'completed' ? 'Completed' : transaction.status === 'pending' ? 'Pending' : 'Cancelled'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination hint */}
      {filteredTransactions.length > 0 && (
        <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
