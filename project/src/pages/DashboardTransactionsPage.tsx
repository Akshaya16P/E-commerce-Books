import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Receipt, ShoppingCart, TrendingUp, Calendar, CheckCircle, Clock, XCircle
} from 'lucide-react';

interface Transaction {
  id: string;
  bookTitle: string;
  amount: number;
  date: Date;
  status: 'pending' | 'completed' | 'cancelled';
  type: 'purchase' | 'sale';
  buyerName?: string;
  sellerName?: string;
}

export default function DashboardTransactionsPage() {
  const { profile } = useAuth();
  const [isAnimated, setIsAnimated] = useState(false);
  const [activeTab, setActiveTab] = useState<'purchases' | 'sales'>('purchases');
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setIsAnimated(true);
    // Mock transaction data
    setTransactions([
      {
        id: '1',
        bookTitle: 'Database System Concepts',
        amount: 450,
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'completed',
        type: 'sale',
        buyerName: 'Priya Sharma'
      },
      {
        id: '2',
        bookTitle: 'Introduction to Algorithms',
        amount: 600,
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: 'completed',
        type: 'purchase',
        sellerName: 'Arjun Mehta'
      },
      {
        id: '3',
        bookTitle: 'Computer Organization and Design',
        amount: 250,
        date: new Date(Date.now() - 1 * 60 * 60 * 1000),
        status: 'pending',
        type: 'sale',
        buyerName: 'Rahul Verma'
      },
      {
        id: '4',
        bookTitle: 'Operating Systems Concepts',
        amount: 550,
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        status: 'completed',
        type: 'purchase',
        sellerName: 'Neha Singh'
      },
      {
        id: '5',
        bookTitle: 'Discrete Mathematics',
        amount: 350,
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        status: 'cancelled',
        type: 'purchase',
        sellerName: 'Vikas Kumar'
      },
      {
        id: '6',
        bookTitle: 'System Design Interview',
        amount: 400,
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        status: 'completed',
        type: 'sale',
        buyerName: 'Anjali Singh'
      },
      {
        id: '7',
        bookTitle: 'Microprocessors and Interfacing',
        amount: 300,
        date: new Date(Date.now() - 12 * 60 * 60 * 1000),
        status: 'pending',
        type: 'purchase',
        sellerName: 'Sanjay Patel'
      },
      {
        id: '8',
        bookTitle: 'Networks and Communication',
        amount: 500,
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        status: 'completed',
        type: 'sale',
        buyerName: 'Deepak Singh'
      }
    ]);
  }, []);

  const filteredTransactions = transactions.filter(t => t.type === activeTab);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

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
            ₹{totalAmount}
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
            ₹{completedAmount}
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
            ₹{pendingAmount}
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
                      {transaction.bookTitle}
                    </h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(transaction.date)}
                      </span>
                      <span className="text-gray-300 dark:text-gray-600">•</span>
                      <span>
                        {transaction.type === 'purchase'
                          ? `from ${transaction.sellerName}`
                          : `to ${transaction.buyerName}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Section */}
                <div className="flex items-end justify-between sm:flex-col sm:items-end gap-2">
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${
                      transaction.type === 'purchase'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-green-600 dark:text-green-400'
                    }`}>
                      {transaction.type === 'purchase' ? '-' : '+'}₹{transaction.amount}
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
