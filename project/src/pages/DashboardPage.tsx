import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { fetchUserBooks, fetchTransactions, formatRelativeTime, formatPrice, getTrustBg } from '../lib/hooks';
import type { Transaction } from '../lib/types';
import {
  Package, ShoppingCart, PiggyBank, IndianRupee, Shield, ArrowLeftRight,
  BookOpen, TrendingUp, Clock, Star, AlertCircle
} from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'listed' | 'sold' | 'review' | 'exchange' | 'saved' | 'purchase';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
}

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const { addToast } = useToast();
  const [isAnimated, setIsAnimated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [useDemo, setUseDemo] = useState(false);

  useEffect(() => {
    setIsAnimated(true);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        setError(null);
        const [transactions] = await Promise.all([
          fetchTransactions(user.id),
        ]);

        // Derive activities from last 5 transactions
        if (transactions.length > 0) {
          const derived: ActivityItem[] = transactions.slice(0, 5).map(t => ({
            id: t.id,
            type: t.transaction_type === 'sale' ? 'sold' : t.transaction_type === 'exchange' ? 'exchange' : 'purchase',
            title: t.book?.title || 'Unknown Book',
            description: t.transaction_type === 'sale'
              ? `Book sold for ${formatPrice(t.amount)}`
              : t.transaction_type === 'exchange'
              ? `Exchange request - ${t.status}`
              : `Purchased for ${formatPrice(t.amount)}`,
            timestamp: t.created_at,
            icon: t.transaction_type === 'sale'
              ? <ShoppingCart className="w-5 h-5 text-green-500" />
              : t.transaction_type === 'exchange'
              ? <ArrowLeftRight className="w-5 h-5 text-orange-500" />
              : <Package className="w-5 h-5 text-blue-500" />
          }));
          setActivities(derived);
        } else {
          setUseDemo(true);
          setActivities(getDemoActivities());
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError('Failed to load dashboard data');
        setUseDemo(true);
        setActivities(getDemoActivities());
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [user?.id]);

  const getDemoActivities = (): ActivityItem[] => [
    {
      id: '1',
      type: 'listed',
      title: 'Database System Concepts',
      description: 'You listed a new book',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      icon: <BookOpen className="w-5 h-5 text-blue-500" />
    },
    {
      id: '2',
      type: 'sold',
      title: 'Data Structures and Algorithms',
      description: 'Book sold for Rs 450',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      icon: <ShoppingCart className="w-5 h-5 text-green-500" />
    },
    {
      id: '3',
      type: 'review',
      title: 'Positive review received',
      description: '5-star rating from Priya Sharma',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      icon: <Star className="w-5 h-5 text-yellow-500" />
    },
    {
      id: '4',
      type: 'exchange',
      title: 'Exchange request accepted',
      description: 'Your exchange with Arjun Mehta is confirmed',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      icon: <ArrowLeftRight className="w-5 h-5 text-orange-500" />
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`transition-all duration-500 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      {/* Welcome Section */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {profile?.full_name || 'Student'}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Here's your BookBridge dashboard overview
        </p>
        {useDemo && !error && (
          <div className="mt-4 flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-700 dark:text-blue-300">
              No transactions yet. Showing demo data to get you started!
            </p>
          </div>
        )}
        {error && (
          <div className="mt-4 flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 animate-stagger">
        {/* Books Sold */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:shadow-lg transition-all duration-300 transform hover:scale-105">
          <div className="absolute top-6 right-6 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl">
            <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="pr-16">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Books Sold
            </p>
            <h3 className="text-4xl font-bold text-gray-900 dark:text-white">
              {profile?.books_sold || 0}
            </h3>
          </div>
        </div>

        {/* Books Bought */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:shadow-lg transition-all duration-300 transform hover:scale-105">
          <div className="absolute top-6 right-6 p-3 bg-green-100 dark:bg-green-900/30 rounded-2xl">
            <ShoppingCart className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <div className="pr-16">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Books Bought
            </p>
            <h3 className="text-4xl font-bold text-gray-900 dark:text-white">
              {profile?.books_bought || 0}
            </h3>
          </div>
        </div>

        {/* Money Saved */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:shadow-lg transition-all duration-300 transform hover:scale-105">
          <div className="absolute top-6 right-6 p-3 bg-purple-100 dark:bg-purple-900/30 rounded-2xl">
            <PiggyBank className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="pr-16">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Money Saved
            </p>
            <h3 className="text-4xl font-bold text-gray-900 dark:text-white">
              ₹{profile?.money_saved || 0}
            </h3>
          </div>
        </div>

        {/* Money Earned */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:shadow-lg transition-all duration-300 transform hover:scale-105">
          <div className="absolute top-6 right-6 p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-2xl">
            <IndianRupee className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div className="pr-16">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Money Earned
            </p>
            <h3 className="text-4xl font-bold text-gray-900 dark:text-white">
              ₹{profile?.money_earned || 0}
            </h3>
          </div>
        </div>

        {/* Trust Score */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:shadow-lg transition-all duration-300 transform hover:scale-105">
          <div className="absolute top-6 right-6 p-3 bg-red-100 dark:bg-red-900/30 rounded-2xl">
            <Shield className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <div className="pr-16">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Trust Score
            </p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-bold text-gray-900 dark:text-white">
                {profile?.trust_score || 0}
              </h3>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getTrustBg(profile?.trust_level || 'bronze')}`}>
                {profile?.trust_level ? profile.trust_level.charAt(0).toUpperCase() + profile.trust_level.slice(1) : 'Bronze'}
              </span>
            </div>
          </div>
        </div>

        {/* Completed Exchanges */}
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:shadow-lg transition-all duration-300 transform hover:scale-105">
          <div className="absolute top-6 right-6 p-3 bg-cyan-100 dark:bg-cyan-900/30 rounded-2xl">
            <ArrowLeftRight className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="pr-16">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              Completed Exchanges
            </p>
            <h3 className="text-4xl font-bold text-gray-900 dark:text-white">
              {profile?.completed_exchanges || 0}
            </h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Your Recent Activity
            </h2>

            {activities.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No activity yet. Start by listing a book!
              </div>
            ) : (
              <div className="space-y-4">
                {activities.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="flex gap-4 p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors animate-fade-in-left"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      {activity.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {activity.title}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {activity.description}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatRelativeTime(activity.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/profile/activity"
              className="block mt-4 text-center py-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              View All Activity
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Quick Actions
            </h2>

            <div className="space-y-3">
              <Link
                to="/sell"
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-center rounded-xl font-medium transition-all duration-300 hover:shadow-lg"
              >
                <Package className="w-4 h-4" />
                Sell a Book
              </Link>

              <Link
                to="/marketplace"
                className="btn-secondary w-full flex items-center justify-center gap-2 py-3 text-center rounded-xl font-medium transition-all duration-300"
              >
                <BookOpen className="w-4 h-4" />
                Browse Marketplace
              </Link>

              <Link
                to="/requests"
                className="btn-secondary w-full flex items-center justify-center gap-2 py-3 text-center rounded-xl font-medium transition-all duration-300"
              >
                <ArrowLeftRight className="w-4 h-4" />
                Request a Book
              </Link>

              {/* Stats Section */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Response Rate</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {profile?.response_rate || 0}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-500"
                      style={{ width: `${profile?.response_rate || 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    Keep it high for better visibility
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
