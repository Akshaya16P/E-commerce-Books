import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/layout/Layout';
import DashboardLayout from './components/layout/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import MarketplacePage from './pages/MarketplacePage';
import BookDetailsPage from './pages/BookDetailsPage';
import SellBookPage from './pages/SellBookPage';
import SemesterPacksPage from './pages/SemesterPacksPage';
import RequestsPage from './pages/RequestsPage';
import MessagesPage from './pages/MessagesPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import DashboardPage from './pages/DashboardPage';
import DashboardListingsPage from './pages/DashboardListingsPage';
import DashboardSavedPage from './pages/DashboardSavedPage';
import DashboardExchangesPage from './pages/DashboardExchangesPage';
import DashboardTransactionsPage from './pages/DashboardTransactionsPage';
import DashboardSettingsPage from './pages/DashboardSettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public layout */}
            <Route element={<Layout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/book/:id" element={<BookDetailsPage />} />
              <Route path="/sell" element={<SellBookPage />} />
              <Route path="/semester-packs" element={<SemesterPacksPage />} />
              <Route path="/requests" element={<RequestsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/profile/:username" element={<ProfilePage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>

            {/* Dashboard layout */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dashboard/listings" element={<DashboardListingsPage />} />
              <Route path="/dashboard/saved" element={<DashboardSavedPage />} />
              <Route path="/dashboard/exchanges" element={<DashboardExchangesPage />} />
              <Route path="/dashboard/transactions" element={<DashboardTransactionsPage />} />
              <Route path="/dashboard/settings" element={<DashboardSettingsPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
