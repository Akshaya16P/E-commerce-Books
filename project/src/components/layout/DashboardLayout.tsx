import { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard, BookOpen, Bookmark, MessageCircle, ArrowLeftRight,
  Receipt, Bell, User, Settings, ChevronLeft, ChevronRight, Package
} from 'lucide-react';
import Navbar from './Navbar';

const sidebarItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { to: '/dashboard/listings', icon: BookOpen, label: 'My Listings' },
  { to: '/dashboard/saved', icon: Bookmark, label: 'Saved Books' },
  { to: '/messages', icon: MessageCircle, label: 'Messages' },
  { to: '/dashboard/exchanges', icon: ArrowLeftRight, label: 'Exchange Requests' },
  { to: '/dashboard/transactions', icon: Receipt, label: 'Transactions' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile/me', icon: User, label: 'Profile' },
  { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { profile } = useAuth();

  const isActive = (path: string) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar />
      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`hidden lg:flex flex-col fixed top-16 left-0 bottom-0 z-30 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 ${
            collapsed ? 'w-16' : 'w-64'
          }`}
        >
          {/* Profile card */}
          {!collapsed && profile && (
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold text-sm">
                  {profile.full_name?.[0] || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {profile.full_name || 'User'}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-medium trust-${profile.trust_level}`}>
                      {profile.trust_level.charAt(0).toUpperCase() + profile.trust_level.slice(1)}
                    </span>
                    <span className="text-xs text-gray-400">
                      &middot; {profile.trust_score} pts
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Nav items */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {sidebarItems.map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(item.to)
                    ? 'bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
                } ${collapsed ? 'justify-center' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            ))}
          </nav>

          {/* Quick sell CTA */}
          {!collapsed && (
            <div className="p-3">
              <Link
                to="/sell"
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-xl transition-colors"
              >
                <Package className="w-4 h-4" />
                Sell a Book
              </Link>
            </div>
          )}

          {/* Collapse toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </aside>

        {/* Mobile nav */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
          <nav className="flex items-center justify-around px-2 py-1.5">
            {sidebarItems.slice(0, 5).map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive(item.to)
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="truncate max-w-[60px]">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Main content */}
        <main className={`flex-1 min-h-[calc(100vh-4rem)] transition-all duration-300 ${
          collapsed ? 'lg:ml-16' : 'lg:ml-64'
        } pb-20 lg:pb-0`}>
          <div className="p-4 sm:p-6 lg:p-8 max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
