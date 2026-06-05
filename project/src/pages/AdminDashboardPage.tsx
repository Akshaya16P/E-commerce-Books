import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Lock, Users, BookOpen, AlertCircle, BarChart3, TrendingUp, Search, Eye, Trash2,
  CheckCircle, Clock, Zap, Activity, Award, DollarSign, UserCheck, Star, MoreVertical,
  ChevronRight, Filter
} from 'lucide-react';

type TabType = 'overview' | 'users' | 'books' | 'reports' | 'analytics';

interface User {
  id: string;
  name: string;
  email: string;
  college: string;
  trustLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
  status: 'active' | 'suspended';
  joinedDate: string;
  avatar: string;
}

interface Book {
  id: string;
  title: string;
  seller: string;
  price: number;
  condition: string;
  status: 'active' | 'sold' | 'flagged';
  image: string;
}

interface Report {
  id: string;
  reporter: string;
  reference: string;
  refType: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'resolved';
  date: string;
}

export default function AdminDashboardPage() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    setIsAnimated(true);
  }, []);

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

  // Mock data for users
  const mockUsers: User[] = [
    {
      id: '1',
      name: 'Rajesh Kumar',
      email: 'rajesh@example.com',
      college: 'IIT Delhi',
      trustLevel: 'gold',
      status: 'active',
      joinedDate: '2024-01-15',
      avatar: 'RK'
    },
    {
      id: '2',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      college: 'Delhi University',
      trustLevel: 'silver',
      status: 'active',
      joinedDate: '2024-02-10',
      avatar: 'PS'
    },
    {
      id: '3',
      name: 'Amit Patel',
      email: 'amit@example.com',
      college: 'BITS Pilani',
      trustLevel: 'platinum',
      status: 'active',
      joinedDate: '2023-11-20',
      avatar: 'AP'
    },
    {
      id: '4',
      name: 'Neha Singh',
      email: 'neha@example.com',
      college: 'JNU',
      trustLevel: 'bronze',
      status: 'suspended',
      joinedDate: '2024-03-05',
      avatar: 'NS'
    },
    {
      id: '5',
      name: 'Vikram Reddy',
      email: 'vikram@example.com',
      college: 'IIIT Hyderabad',
      trustLevel: 'gold',
      status: 'active',
      joinedDate: '2024-01-28',
      avatar: 'VR'
    },
    {
      id: '6',
      name: 'Anjali Verma',
      email: 'anjali@example.com',
      college: 'Ashoka University',
      trustLevel: 'silver',
      status: 'active',
      joinedDate: '2024-02-22',
      avatar: 'AV'
    },
    {
      id: '7',
      name: 'Rohan Gupta',
      email: 'rohan@example.com',
      college: 'DTU',
      trustLevel: 'bronze',
      status: 'active',
      joinedDate: '2024-03-10',
      avatar: 'RG'
    },
    {
      id: '8',
      name: 'Divya Nair',
      email: 'divya@example.com',
      college: 'IIM Ahmedabad',
      trustLevel: 'gold',
      status: 'active',
      joinedDate: '2023-12-05',
      avatar: 'DN'
    },
  ];

  // Mock data for books
  const mockBooks: Book[] = [
    {
      id: '1',
      title: 'Introduction to Algorithms',
      seller: 'Rajesh Kumar',
      price: 350,
      condition: 'Like New',
      status: 'active',
      image: '📚'
    },
    {
      id: '2',
      title: 'Database System Concepts',
      seller: 'Priya Sharma',
      price: 280,
      condition: 'Good',
      status: 'active',
      image: '📖'
    },
    {
      id: '3',
      title: 'Operating Systems',
      seller: 'Amit Patel',
      price: 420,
      condition: 'Excellent',
      status: 'sold',
      image: '📕'
    },
    {
      id: '4',
      title: 'Data Structures',
      seller: 'Vikram Reddy',
      price: 195,
      condition: 'Fair',
      status: 'active',
      image: '📗'
    },
    {
      id: '5',
      title: 'Discrete Mathematics',
      seller: 'Neha Singh',
      price: 310,
      condition: 'Good',
      status: 'flagged',
      image: '📘'
    },
    {
      id: '6',
      title: 'Linear Algebra',
      seller: 'Anjali Verma',
      price: 240,
      condition: 'Like New',
      status: 'active',
      image: '📙'
    },
  ];

  // Mock data for reports
  const mockReports: Report[] = [
    {
      id: '1',
      reporter: 'User001',
      reference: 'Introduction to Algorithms',
      refType: 'Book Listing',
      reason: 'Suspected fraud - item condition misrepresented',
      status: 'pending',
      date: '2024-06-02'
    },
    {
      id: '2',
      reporter: 'User042',
      reference: 'Rajesh Kumar',
      refType: 'User Account',
      reason: 'Inappropriate behavior in messages',
      status: 'reviewed',
      date: '2024-06-01'
    },
    {
      id: '3',
      reporter: 'User156',
      reference: 'Data Structures Book',
      refType: 'Book Listing',
      reason: 'Price seems unreasonable',
      status: 'resolved',
      date: '2024-05-30'
    },
    {
      id: '4',
      reporter: 'User089',
      reference: 'Priya Sharma',
      refType: 'User Account',
      reason: 'Non-delivery of item',
      status: 'pending',
      date: '2024-06-03'
    },
    {
      id: '5',
      reporter: 'User234',
      reference: 'Operating Systems',
      refType: 'Book Listing',
      reason: 'Duplicate listing detected',
      status: 'resolved',
      date: '2024-05-28'
    },
  ];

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
        return 'bg-green-500/20 text-green-400';
      case 'suspended':
        return 'bg-red-500/20 text-red-400';
      case 'sold':
        return 'bg-blue-500/20 text-blue-400';
      case 'flagged':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'pending':
        return 'bg-orange-500/20 text-orange-400';
      case 'reviewed':
        return 'bg-purple-500/20 text-purple-400';
      case 'resolved':
        return 'bg-green-500/20 text-green-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className={`transition-all duration-500 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-100 mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Manage platform moderation and analytics</p>
      </div>

      {/* Tabs Navigation */}
      <div className="mb-8 flex flex-wrap gap-2 border-b border-gray-700 pb-0">
        {(['overview', 'users', 'books', 'reports', 'analytics'] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-medium text-sm uppercase tracking-wide transition-all duration-300 border-b-2 ${
              activeTab === tab
                ? 'border-primary-500 text-primary-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fade-in">
          {/* Platform Statistics */}
          <div>
            <h2 className="text-xl font-bold text-gray-100 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-400" />
              Platform Statistics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Users', value: '12,450', icon: Users, color: 'from-blue-500 to-blue-600' },
                { label: 'Total Books Listed', value: '34,200', icon: BookOpen, color: 'from-purple-500 to-purple-600' },
                { label: 'Active Listings', value: '8,750', icon: TrendingUp, color: 'from-green-500 to-green-600' },
                { label: 'Revenue (Commission)', value: '₹2.4L', icon: DollarSign, color: 'from-yellow-500 to-yellow-600' },
              ].map((stat, idx) => {
                const IconComponent = stat.icon;
                return (
                  <div key={idx} className="group glass-card p-6 rounded-2xl border border-gray-700/50 hover:border-gray-600/80 transition-all duration-300 overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br opacity-10 group-hover:opacity-20 transition-opacity" style={{ backgroundImage: `linear-gradient(135deg, var(--color-1), var(--color-2))` }}></div>
                    <div className="relative">
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-medium text-gray-400">{stat.label}</p>
                        <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color}`}>
                          <IconComponent className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <h3 className="text-3xl font-bold text-gray-100">{stat.value}</h3>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Growth Metrics */}
          <div>
            <h2 className="text-xl font-bold text-gray-100 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-400" />
              Growth Metrics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'New Users This Month', value: '+1,240', trend: '↑12%', color: 'bg-green-500/20 text-green-400' },
                { label: 'Transactions This Month', value: '3,450', trend: '↑8%', color: 'bg-blue-500/20 text-blue-400' },
                { label: 'Active Reports', value: '12', trend: 'High', color: 'bg-orange-500/20 text-orange-400' },
                { label: 'Avg Trust Score', value: '67', trend: 'Good', color: 'bg-purple-500/20 text-purple-400' },
              ].map((metric, idx) => (
                <div key={idx} className="glass-card p-6 rounded-2xl border border-gray-700/50">
                  <p className="text-sm font-medium text-gray-400 mb-2">{metric.label}</p>
                  <div className="flex items-end justify-between">
                    <h3 className="text-2xl font-bold text-gray-100">{metric.value}</h3>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${metric.color}`}>
                      {metric.trend}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Charts Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { title: 'User Growth', icon: Users },
              { title: 'Transaction Volume', icon: Activity },
            ].map((chart, idx) => (
              <div key={idx} className="glass-card p-8 rounded-2xl border border-gray-700/50 flex flex-col items-center justify-center min-h-80">
                <div className="p-4 rounded-lg bg-gradient-to-br from-primary-500/20 to-accent-500/20 mb-4">
                  {<chart.icon className="w-8 h-8 text-primary-400" />}
                </div>
                <h3 className="text-lg font-semibold text-gray-100 mb-2">{chart.title}</h3>
                <p className="text-sm text-gray-500 text-center">Chart visualization area</p>
                <div className="mt-6 w-full h-32 bg-gradient-to-t from-primary-500/10 to-transparent rounded-lg"></div>
              </div>
            ))}
          </div>

          {/* Recent Activity Feed */}
          <div>
            <h2 className="text-xl font-bold text-gray-100 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-400" />
              Recent Activity
            </h2>
            <div className="glass-card rounded-2xl border border-gray-700/50 overflow-hidden">
              <div className="divide-y divide-gray-700/50">
                {[
                  { action: 'New user registration', user: 'Arjun Desai', time: '5 min ago', icon: UserCheck, color: 'text-blue-400' },
                  { action: 'Book listing reported', book: 'Data Structures', reason: 'Suspected fraud', time: '12 min ago', icon: AlertCircle, color: 'text-orange-400' },
                  { action: 'User account suspended', user: 'Neha Singh', reason: 'Repeated violations', time: '1 hour ago', icon: Lock, color: 'text-red-400' },
                  { action: 'New review posted', user: 'Priya Sharma', rating: '5 stars', time: '3 hours ago', icon: Star, color: 'text-yellow-400' },
                  { action: 'Transaction completed', amount: '₹850', user: 'Rajesh Kumar', time: '5 hours ago', icon: CheckCircle, color: 'text-green-400' },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 hover:bg-gray-800/50 transition-colors flex items-center gap-4">
                    <div className={`p-2.5 rounded-lg bg-gray-800/50`}>
                      {<item.icon className={`w-5 h-5 ${item.color}`} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-100">
                        {item.action}
                        {('user' in item || 'book' in item) && (
                          <span className="text-primary-400 ml-1">
                            {('user' in item && item.user) || ('book' in item && item.book) || ''}
                          </span>
                        )}
                      </p>
                      {'reason' in item && <p className="text-xs text-gray-500">{item.reason}</p>}
                      {'rating' in item && <p className="text-xs text-gray-500">{item.rating}</p>}
                      {'amount' in item && <p className="text-xs text-gray-500">{item.amount}</p>}
                    </div>
                    <span className="text-xs text-gray-500 whitespace-nowrap">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Search users..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>
            <button className="px-4 py-2.5 rounded-lg border border-gray-700 hover:border-gray-600 text-gray-400 hover:text-gray-300 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>

          <div className="glass-card rounded-2xl border border-gray-700/50 overflow-hidden">
            <div className="space-y-0">
              {mockUsers.map((user, idx) => (
                <div
                  key={user.id}
                  className={`p-4 hover:bg-gray-800/50 transition-colors flex items-center gap-4 ${
                    idx !== mockUsers.length - 1 ? 'border-b border-gray-700/30' : ''
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                    {user.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-100 truncate">{user.name}</p>
                    <p className="text-sm text-gray-400 truncate">{user.email}</p>
                    <p className="text-xs text-gray-500">{user.college}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getTrustBadgeColor(user.trustLevel)}`}>
                      {user.trustLevel.charAt(0).toUpperCase() + user.trustLevel.slice(1)}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(user.status)}`}>
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </span>
                    <span className="text-xs text-gray-500">{user.joinedDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors text-gray-400 hover:text-gray-300">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors text-gray-400 hover:text-gray-300">
                      <Lock className="w-4 h-4" />
                    </button>
                    <button className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors text-gray-400 hover:text-gray-300">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Showing 1-8 of 12,450 users</p>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-600 transition-colors disabled:opacity-50" disabled>
                Previous
              </button>
              <button className="px-4 py-2 rounded-lg border border-primary-500 bg-primary-500/10 text-primary-400">
                1
              </button>
              <button className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-600 transition-colors">
                2
              </button>
              <button className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-600 transition-colors">
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Books Tab */}
      {activeTab === 'books' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Search books..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>
            <button className="px-4 py-2.5 rounded-lg border border-gray-700 hover:border-gray-600 text-gray-400 hover:text-gray-300 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockBooks.map((book) => (
              <div key={book.id} className="glass-card rounded-2xl border border-gray-700/50 overflow-hidden hover:border-gray-600/80 transition-all duration-300">
                <div className="aspect-square bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center text-5xl">
                  {book.image}
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-gray-100 truncate">{book.title}</h3>
                    <p className="text-sm text-gray-400">{book.seller}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-primary-400">₹{book.price}</span>
                    <span className="text-xs text-gray-500 px-2.5 py-1 bg-gray-800 rounded-full">{book.condition}</span>
                  </div>
                  <div className="pt-3 border-t border-gray-700/30">
                    <div className="mb-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(book.status)}`}>
                        {book.status.charAt(0).toUpperCase() + book.status.slice(1)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 py-2 rounded-lg bg-gray-800/50 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors flex items-center justify-center gap-1">
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      <button className="flex-1 py-2 rounded-lg bg-gray-800/50 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors flex items-center justify-center gap-1">
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                      <button className="flex-1 py-2 rounded-lg bg-gray-800/50 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors flex items-center justify-center gap-1">
                        <Zap className="w-4 h-4" />
                        Feature
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="space-y-6 animate-fade-in">
          <div className="glass-card rounded-2xl border border-gray-700/50 overflow-hidden">
            <div className="space-y-0">
              {mockReports.map((report, idx) => (
                <div
                  key={report.id}
                  className={`p-4 hover:bg-gray-800/50 transition-colors ${
                    idx !== mockReports.length - 1 ? 'border-b border-gray-700/30' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-100">{report.reference}</h3>
                        <span className="text-xs px-2.5 py-1 bg-gray-800 text-gray-400 rounded-full">{report.refType}</span>
                      </div>
                      <p className="text-sm text-gray-400 mb-1">Reporter: {report.reporter}</p>
                      <p className="text-sm text-gray-500">Reason: {report.reason}</p>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(report.status)}`}>
                        {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      </span>
                      <span className="text-xs text-gray-500">{report.date}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-gray-700/30">
                    <button className="px-3 py-1.5 rounded-lg bg-gray-800/50 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors">
                      Review
                    </button>
                    <button className="px-3 py-1.5 rounded-lg bg-gray-800/50 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors">
                      Resolve
                    </button>
                    <button className="px-3 py-1.5 rounded-lg bg-gray-800/50 hover:bg-gray-800 text-gray-300 text-sm font-medium transition-colors">
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Colleges by Users */}
            <div className="glass-card rounded-2xl border border-gray-700/50 p-6">
              <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-400" />
                Top Colleges by Users
              </h3>
              <div className="space-y-4">
                {[
                  { college: 'IIT Delhi', users: 1840, percentage: 85 },
                  { college: 'Delhi University', users: 1240, percentage: 68 },
                  { college: 'BITS Pilani', users: 980, percentage: 55 },
                  { college: 'JNU', users: 720, percentage: 42 },
                  { college: 'IIIT Hyderabad', users: 640, percentage: 35 },
                ].map((item, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-300">{item.college}</span>
                      <span className="text-sm text-primary-400 font-semibold">{item.users}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent-500"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Departments */}
            <div className="glass-card rounded-2xl border border-gray-700/50 p-6">
              <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-accent-400" />
                Top Departments
              </h3>
              <div className="space-y-4">
                {[
                  { dept: 'Computer Science', count: 3240, percentage: 90 },
                  { dept: 'Electronics', count: 1820, percentage: 65 },
                  { dept: 'Mechanical', count: 1540, percentage: 55 },
                  { dept: 'Civil', count: 980, percentage: 35 },
                  { dept: 'Chemical', count: 760, percentage: 28 },
                ].map((item, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-300">{item.dept}</span>
                      <span className="text-sm text-accent-400 font-semibold">{item.count}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-accent-500 to-primary-500"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Average Sale Price */}
            <div className="glass-card rounded-2xl border border-gray-700/50 p-6">
              <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-400" />
                Average Sale Price by Category
              </h3>
              <div className="space-y-4">
                {[
                  { category: 'Technical Books', price: 385, percentage: 75 },
                  { category: 'Fiction', price: 240, percentage: 48 },
                  { category: 'Reference', price: 450, percentage: 85 },
                  { category: 'Notebooks', price: 65, percentage: 12 },
                  { category: 'Competitive Prep', price: 520, percentage: 95 },
                ].map((item, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-300">{item.category}</span>
                      <span className="text-sm text-green-400 font-semibold">₹{item.price}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Most Popular Books */}
            <div className="glass-card rounded-2xl border border-gray-700/50 p-6">
              <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-400" />
                Most Popular Books
              </h3>
              <div className="space-y-4">
                {[
                  { book: 'Introduction to Algorithms', views: 2840, percentage: 90 },
                  { book: 'Operating Systems', views: 2120, percentage: 72 },
                  { book: 'Database Concepts', views: 1890, percentage: 65 },
                  { book: 'Discrete Mathematics', views: 1540, percentage: 52 },
                  { book: 'Data Structures', views: 1240, percentage: 42 },
                ].map((item, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-300">{item.book}</span>
                      <span className="text-sm text-orange-400 font-semibold">{item.views}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-red-500"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Additional Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Exchange Rate', value: '34.2%', subtext: 'vs Total Transactions', color: 'from-blue-500 to-blue-600' },
              { label: 'Fraud Detection Rate', value: '0.8%', subtext: 'Reported Listings', color: 'from-red-500 to-red-600' },
              { label: 'Avg Response Time', value: '2.3h', subtext: 'User Support', color: 'from-purple-500 to-purple-600' },
              { label: 'Customer Satisfaction', value: '4.6/5', subtext: 'Based on Reviews', color: 'from-green-500 to-green-600' },
            ].map((metric, idx) => (
              <div key={idx} className="glass-card p-6 rounded-2xl border border-gray-700/50">
                <p className="text-sm font-medium text-gray-400 mb-3">{metric.label}</p>
                <h3 className="text-3xl font-bold text-gray-100 mb-1">{metric.value}</h3>
                <p className="text-xs text-gray-500">{metric.subtext}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
