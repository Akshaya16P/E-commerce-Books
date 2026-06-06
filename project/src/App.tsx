import { lazy, Suspense, Component, ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './lib/toast';
import Layout from './components/layout/Layout';
import DashboardLayout from './components/layout/DashboardLayout';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const MarketplacePage = lazy(() => import('./pages/MarketplacePage'));
const BookDetailsPage = lazy(() => import('./pages/BookDetailsPage'));
const SellBookPage = lazy(() => import('./pages/SellBookPage'));
const SemesterPacksPage = lazy(() => import('./pages/SemesterPacksPage'));
const RequestsPage = lazy(() => import('./pages/RequestsPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DashboardListingsPage = lazy(() => import('./pages/DashboardListingsPage'));
const DashboardSavedPage = lazy(() => import('./pages/DashboardSavedPage'));
const DashboardExchangesPage = lazy(() => import('./pages/DashboardExchangesPage'));
const DashboardTransactionsPage = lazy(() => import('./pages/DashboardTransactionsPage'));
const DashboardSettingsPage = lazy(() => import('./pages/DashboardSettingsPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-gray-500 dark:text-gray-400">Loading...</span>
      </div>
    </div>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: string }> {
  state = { hasError: false, error: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="glass-card p-8 max-w-md text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-error-100 dark:bg-error-900/50 flex items-center justify-center">
              <svg className="w-6 h-6 text-error-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Something went wrong</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{this.state.error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary text-sm">
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile?.is_admin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function SuspenseWrap({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <ErrorBoundary>
            <BrowserRouter>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<SuspenseWrap><LandingPage /></SuspenseWrap>} />
                  <Route path="/login" element={<SuspenseWrap><PublicOnlyRoute><LoginPage /></PublicOnlyRoute></SuspenseWrap>} />
                  <Route path="/register" element={<SuspenseWrap><PublicOnlyRoute><RegisterPage /></PublicOnlyRoute></SuspenseWrap>} />
                  <Route path="/forgot-password" element={<SuspenseWrap><PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute></SuspenseWrap>} />
                  <Route path="/reset-password" element={<SuspenseWrap><ProtectedRoute><ResetPasswordPage /></ProtectedRoute></SuspenseWrap>} />
                  <Route path="/marketplace" element={<SuspenseWrap><MarketplacePage /></SuspenseWrap>} />
                  <Route path="/book/:id" element={<SuspenseWrap><BookDetailsPage /></SuspenseWrap>} />
                  <Route path="/sell" element={<SuspenseWrap><ProtectedRoute><SellBookPage /></ProtectedRoute></SuspenseWrap>} />
                  <Route path="/semester-packs" element={<SuspenseWrap><SemesterPacksPage /></SuspenseWrap>} />
                  <Route path="/requests" element={<SuspenseWrap><RequestsPage /></SuspenseWrap>} />
                  <Route path="/messages" element={<SuspenseWrap><ProtectedRoute><MessagesPage /></ProtectedRoute></SuspenseWrap>} />
                  <Route path="/notifications" element={<SuspenseWrap><ProtectedRoute><NotificationsPage /></ProtectedRoute></SuspenseWrap>} />
                  <Route path="/profile/:username" element={<SuspenseWrap><ProfilePage /></SuspenseWrap>} />
                  <Route path="/profile/me" element={<SuspenseWrap><ProtectedRoute><ProfilePage /></ProtectedRoute></SuspenseWrap>} />
                </Route>

                <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                  <Route path="/dashboard" element={<SuspenseWrap><DashboardPage /></SuspenseWrap>} />
                  <Route path="/dashboard/listings" element={<SuspenseWrap><DashboardListingsPage /></SuspenseWrap>} />
                  <Route path="/dashboard/saved" element={<SuspenseWrap><DashboardSavedPage /></SuspenseWrap>} />
                  <Route path="/dashboard/exchanges" element={<SuspenseWrap><DashboardExchangesPage /></SuspenseWrap>} />
                  <Route path="/dashboard/transactions" element={<SuspenseWrap><DashboardTransactionsPage /></SuspenseWrap>} />
                  <Route path="/dashboard/settings" element={<SuspenseWrap><DashboardSettingsPage /></SuspenseWrap>} />
                  <Route path="/admin" element={<SuspenseWrap><AdminRoute><AdminDashboardPage /></AdminRoute></SuspenseWrap>} />
                </Route>

                <Route path="*" element={<SuspenseWrap><NotFoundPage /></SuspenseWrap>} />
              </Routes>
            </BrowserRouter>
          </ErrorBoundary>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
