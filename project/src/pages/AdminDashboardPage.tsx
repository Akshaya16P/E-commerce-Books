import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { supabase } from '../lib/supabase';
import {
  Lock, Users, BookOpen, AlertCircle, BarChart3, TrendingUp, Search, Eye, Trash2,
  CheckCircle, Clock, Zap, Activity, Award, DollarSign, UserCheck, Star, Shield,
  ChevronRight, Filter, Loader, X
} from 'lucide-react';
import type { Profile, Book, Report } from '../lib/types';

type TabType = 'overview' | 'users' | 'books' | 'reports' | 'analytics';

export default function AdminDashboardPage() {
  const { profile } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Overview data
  const [stats, setStats] = useState({ books: 0, users: 0, transactions: 0 });
  const [growthMetrics, setGrowthMetrics] = useState({
    newUsersThisMonth: 0,
    transactionsThisMonth: 0,
    activeReports: 0,
    avgTrustScore: 0,
  });

  // Users data
  const [users, setUsers] = useState<Profile[]>([]);
  const [searchUser, setSearchUser] = useState('');

  // Books data
  const [books, setBooks] = useState<Book[]>([]);
  const [searchBook, setSearchBook] = useState('');

  // Reports data
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    if (profile?.is_admin) {
      loadDashboardData();
    }
  }, [profile]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Load stats
      const booksResult = await supabase.from('books').select('id', { count: 'exact', head: true });
      const usersResult = await supabase.from('profiles').select('id', { count: 'exact', head: true });
      const transResult = await supabase.from('transactions').select('id', { count: 'exact', head: true });

      setStats({
        books: booksResult.count || 0,
        users: usersResult.count || 0,
        transactions: transResult.count || 0,
      });

      // Load growth metrics
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      const newUsersResult = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .gt('created_at', monthAgo.toISOString());

      const newTransResult = await supabase
        .from('transactions')
        .select('id', { count: 'exact', head: true })
        .gt('created_at', monthAgo.toISOString());

      const reportsResult = await supabase
        .from('reports')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');

      const { data: scoresData } = await supabase.from('profiles').select('trust_score');
      const scores = (scoresData || []).map((p: any) => p.trust_score || 0);
      const avgScore = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 0;

      setGrowthMetrics({
        newUsersThisMonth: newUsersResult.count || 0,
        transactionsThisMonth: newTransResult.count || 0,
        activeReports: reportsResult.count || 0,
        avgTrustScore: avgScore,
      });

      // Load users
      const { data: usersData } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      setUsers((usersData as Profile[]) || []);

      // Load books
      const { data: booksData } = await supabase
        .from('books')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(50);
      setBooks((booksData as Book[]) || []);

      // Load reports
      const { data: reportsData } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      setReports((reportsData as Report[]) || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyUser = async (userId: string) => {
    try {
      await supabase.from('profiles').update({ is_verified: true }).eq('id', userId);
      setUsers(users.map(u => u.id === userId ? { ...u, is_verified: true } : u));
      addToast('success', 'User verified');
    } catch (err) {
      addToast('error', 'Failed to verify user');
    }
  };

  const handleSuspendUser = async (userId: string) => {
    try {
      await supabase.from('profiles').update({ is_verified: false }).eq('id', userId);
      setUsers(users.map(u => u.id === userId ? { ...u, is_verified: false } : u));
      addToast('success', 'User suspended');
    } catch (err) {
      addToast('error', 'Failed to suspend user');
    }
  };

  const handleRemoveBook = async (bookId: string) => {
    try {
      await supabase.from('books').update({ deleted_at: new Date().toISOString(), is_available: false }).eq('id', bookId);
      setBooks(books.filter(b => b.id !== bookId));
      addToast('success', 'Book removed');
    } catch (err) {
      addToast('error', 'Failed to remove book');
    }
  };

  const handleResolveReport = async (reportId: string) => {
    try {
      await supabase.from('reports').update({ status: 'resolved' }).eq('id', reportId);
      setReports(reports.map(r => r.id === reportId ? { ...r, status: 'resolved' } : r));
      addToast('success', 'Report resolved');
    } catch (err) {
      addToast('error', 'Failed to resolve report');
    }
  };

  const handleDismissReport = async (reportId: string) => {
    try {
      await supabase.from('reports').update({ status: 'dismissed' }).eq('id', reportId);
      setReports(reports.filter(r => r.id !== reportId));
      addToast('success', 'Report dismissed');
    } catch (err) {
      addToast('error', 'Failed to dismiss report');
    }
  };

  // Access control check
  if (!profile?.is_admin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 dark:from-gray-900 dark:to-black text-center px-4">
        <div className="mb-6 p-6 rounded-3xl bg-red-500/10 border border-red-500/20">
          <Lock className="w-16 h-16 text-red-500 mx-auto" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">Access Denied</h1>
        <p className="text-gray-400 text-lg max-w-md">
          You don't have permission to access this page.
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.username?.toLowerCase().includes(searchUser.toLowerCase())
  );

  const filteredBooks = books.filter(b =>
    b.title.toLowerCase().includes(searchBook.toLowerCase()) ||
    b.author.toLowerCase().includes(searchBook.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <Loader className="w-10 h-10 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900">
        <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Error loading dashboard</h2>
        <p className="text-gray-400 mb-4">{error}</p>
        <button onClick={loadDashboardData} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">
          Try again
        </button>
      </div>
    );
  }

  const getTrustBadgeColor = (level: string) => {
    switch (level) {
      case 'bronze':
        return 'bg-orange-500/20 text-orange-400';
      case 'silver':
        return 'bg-gray-500/20 text-gray-400';
      case 'gold':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'platinum':
        return 'bg-cyan-500/20 text-cyan-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'available':
        return 'bg-green-500/20 text-green-400';
      case 'suspended':
      case 'sold':
      case 'flagged':
        return 'bg-red-500/20 text-red-400';
      case 'pending':
        return 'bg-orange-500/20 text-orange-400';
      case 'reviewed':
        return 'bg-purple-500/20 text-purple-400';
      case 'resolved':
      case 'dismissed':
        return 'bg-green-500/20 text-green-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-indigo-400" />
            <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
          </div>
          <p className="text-gray-400">Manage platform moderation and analytics</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 border-b border-gray-700">
          {['overview', 'users', 'books', 'reports', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as TabType)}
              className={`px-6 py-3 font-medium transition-colors border-b-2 capitalize ${
                activeTab === tab
                  ? 'text-indigo-400 border-indigo-400'
                  : 'text-gray-400 hover:text-gray-300 border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <StatCard icon={<BookOpen />} label="Total Books" value={stats.books} color="bg-blue-500/20 text-blue-400" />
              <StatCard icon={<Users />} label="Total Users" value={stats.users} color="bg-purple-500/20 text-purple-400" />
              <StatCard icon={<CheckCircle />} label="Transactions" value={stats.transactions} color="bg-green-500/20 text-green-400" />
              <StatCard icon={<AlertCircle />} label="Active Reports" value={growthMetrics.activeReports} color="bg-red-500/20 text-red-400" />
            </div>

            {/* Growth Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <MetricCard icon={<TrendingUp />} label="New Users (Month)" value={growthMetrics.newUsersThisMonth} />
              <MetricCard icon={<Zap />} label="Transactions (Month)" value={growthMetrics.transactionsThisMonth} />
              <MetricCard icon={<Star />} label="Avg Trust Score" value={growthMetrics.avgTrustScore} />
              <MetricCard icon={<Activity />} label="Platform Health" value="100%" />
            </div>

            {/* Recent Activity */}
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-400" />
                Recent Transactions
              </h3>
              <div className="space-y-3">
                {reports.slice(0, 5).map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{report.reason}</p>
                      <p className="text-xs text-gray-400">{report.reference_type}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <div className="mb-6 flex items-center gap-2 bg-gray-800/50 border border-gray-700/50 rounded-lg px-4 py-2">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none"
              />
            </div>

            <div className="grid gap-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-white">{user.full_name || user.username}</p>
                    <p className="text-sm text-gray-400">{user.username}</p>
                    <div className="flex gap-2 mt-2 text-xs">
                      <span className={`px-2 py-1 rounded ${getTrustBadgeColor(user.trust_level)}`}>
                        {user.trust_level}
                      </span>
                      <span className={`px-2 py-1 rounded ${getStatusColor(user.is_verified ? 'active' : 'suspended')}`}>
                        {user.is_verified ? 'Verified' : 'Suspended'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => user.is_verified ? handleSuspendUser(user.id) : handleVerifyUser(user.id)}
                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                        user.is_verified
                          ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                          : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                      }`}
                    >
                      {user.is_verified ? 'Suspend' : 'Verify'}
                    </button>
                    <button className="px-3 py-1 rounded text-sm font-medium bg-gray-700/50 text-gray-300 hover:bg-gray-700">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Books Tab */}
        {activeTab === 'books' && (
          <div>
            <div className="mb-6 flex items-center gap-2 bg-gray-800/50 border border-gray-700/50 rounded-lg px-4 py-2">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search books..."
                value={searchBook}
                onChange={(e) => setSearchBook(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none"
              />
            </div>

            <div className="grid gap-4">
              {filteredBooks.map((book) => (
                <div key={book.id} className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-white">{book.title}</p>
                    <p className="text-sm text-gray-400">{book.author} • ₹{book.selling_price}</p>
                    <p className="text-xs text-gray-500 mt-1">{book.condition} • {book.listing_type}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 rounded text-sm font-medium bg-gray-700/50 text-gray-300 hover:bg-gray-700">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemoveBook(book.id)}
                      className="px-3 py-1 rounded text-sm font-medium bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div>
            <div className="grid gap-4">
              {reports.map((report) => (
                <div key={report.id} className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="font-semibold text-white">{report.reason}</p>
                      <p className="text-sm text-gray-400">{report.reference_type}</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 mb-4">{report.description}</p>
                  <div className="flex gap-2">
                    {report.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleResolveReport(report.id)}
                          className="flex-1 px-3 py-2 rounded text-sm font-medium bg-green-500/20 text-green-400 hover:bg-green-500/30"
                        >
                          <CheckCircle className="w-4 h-4 inline mr-2" />
                          Resolve
                        </button>
                        <button
                          onClick={() => handleDismissReport(report.id)}
                          className="flex-1 px-3 py-2 rounded text-sm font-medium bg-gray-700/50 text-gray-300 hover:bg-gray-700"
                        >
                          <X className="w-4 h-4 inline mr-2" />
                          Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnalyticsCard title="Top Colleges" data={['IIT Delhi', 'NIT Trichy', 'BITS Pilani', 'DTU', 'VIT Vellore']} />
              <AnalyticsCard title="Top Departments" data={['Computer Science', 'Electronics', 'Mechanical', 'Electrical', 'Civil']} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-3 ${color}`}>
        {icon}
      </div>
      <p className="text-gray-400 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

function MetricCard({ icon, label, value }: MetricCardProps) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-gray-400 text-sm">{label}</p>
        <div className="text-indigo-400">{icon}</div>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

interface AnalyticsCardProps {
  title: string;
  data: string[];
}

function AnalyticsCard({ title, data }: AnalyticsCardProps) {
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <div className="flex-1 bg-gray-700/50 rounded-full h-2 overflow-hidden">
              <div
                className="bg-indigo-500 h-full"
                style={{ width: `${100 - idx * 15}%` }}
              />
            </div>
            <span className="text-sm text-gray-300 w-32">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
