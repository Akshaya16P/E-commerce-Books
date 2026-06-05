import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  User, Bell, Lock, AlertTriangle, Save, X, Check
} from 'lucide-react';

interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  exchangeUpdates: boolean;
  sellerNotifications: boolean;
  buyerNotifications: boolean;
}

export default function DashboardSettingsPage() {
  const { profile } = useAuth();
  const [isAnimated, setIsAnimated] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'privacy' | 'danger'>('profile');

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    fullName: profile?.full_name || '',
    email: profile?.username || '',
    bio: profile?.bio || ''
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    exchangeUpdates: true,
    sellerNotifications: true,
    buyerNotifications: true
  });

  // Privacy Settings
  const [privacySettings, setPrivacySettings] = useState({
    showProfile: true,
    allowMessages: true,
    allowExchangeRequests: true
  });

  useEffect(() => {
    setIsAnimated(true);
  }, []);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNotificationChange = (key: keyof NotificationSettings) => {
    setNotificationSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handlePrivacyChange = (key: keyof typeof privacySettings) => {
    setPrivacySettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaveSuccess(true);
    setIsSaving(false);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSaveNotifications = async () => {
    setIsSaving(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaveSuccess(true);
    setIsSaving(false);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSavePrivacy = async () => {
    setIsSaving(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaveSuccess(true);
    setIsSaving(false);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      setIsSaving(true);
      // Simulate deletion
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsSaving(false);
      alert('Account deleted successfully. Redirecting...');
      // window.location.href = '/';
    }
  };

  return (
    <div className={`transition-all duration-500 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 animate-fade-in-down border-b border-gray-200 dark:border-gray-800">
        {(['profile', 'notifications', 'privacy', 'danger'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-all duration-300 ${
              activeTab === tab
                ? 'border-primary-600 dark:border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            {tab === 'profile' && <span className="flex items-center gap-2"><User className="w-4 h-4" /> Profile</span>}
            {tab === 'notifications' && <span className="flex items-center gap-2"><Bell className="w-4 h-4" /> Notifications</span>}
            {tab === 'privacy' && <span className="flex items-center gap-2"><Lock className="w-4 h-4" /> Privacy</span>}
            {tab === 'danger' && <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Danger</span>}
          </button>
        ))}
      </div>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl animate-fade-in-up">
          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Profile Information
            </h2>

            <div className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={profileForm.fullName}
                  onChange={handleProfileChange}
                  placeholder="Enter your full name"
                  className="input-field w-full"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={profileForm.email}
                  onChange={handleProfileChange}
                  placeholder="your.email@example.com"
                  className="input-field w-full"
                  disabled
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Email cannot be changed
                </p>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Bio
                </label>
                <textarea
                  name="bio"
                  value={profileForm.bio}
                  onChange={handleProfileChange}
                  placeholder="Tell other students about yourself..."
                  rows={4}
                  className="input-field w-full"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {profileForm.bio.length}/150 characters
                </p>
              </div>

              {/* Save Button */}
              <div className="flex gap-3">
                <button
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>

                {saveSuccess && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                    <Check className="w-4 h-4" />
                    Saved successfully
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Settings */}
      {activeTab === 'notifications' && (
        <div className="max-w-2xl animate-fade-in-up">
          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Notification Preferences
            </h2>

            <div className="space-y-6">
              {/* Email Notifications */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Email Notifications
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Receive updates via email
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange('emailNotifications')}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    notificationSettings.emailNotifications
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      notificationSettings.emailNotifications ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* SMS Notifications */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    SMS Notifications
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Receive updates via SMS
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange('smsNotifications')}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    notificationSettings.smsNotifications
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      notificationSettings.smsNotifications ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Push Notifications */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Push Notifications
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Receive push notifications on your device
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange('pushNotifications')}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    notificationSettings.pushNotifications
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      notificationSettings.pushNotifications ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Exchange Updates */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Exchange Updates
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get notified about exchange requests
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange('exchangeUpdates')}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    notificationSettings.exchangeUpdates
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      notificationSettings.exchangeUpdates ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Save Button */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSaveNotifications}
                  disabled={isSaving}
                  className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </button>

                {saveSuccess && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                    <Check className="w-4 h-4" />
                    Saved successfully
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Settings */}
      {activeTab === 'privacy' && (
        <div className="max-w-2xl animate-fade-in-up">
          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Privacy Settings
            </h2>

            <div className="space-y-6">
              {/* Show Profile */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Public Profile
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Allow others to see your profile
                  </p>
                </div>
                <button
                  onClick={() => handlePrivacyChange('showProfile')}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    privacySettings.showProfile
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      privacySettings.showProfile ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Allow Messages */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Allow Messages
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Allow others to send you messages
                  </p>
                </div>
                <button
                  onClick={() => handlePrivacyChange('allowMessages')}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    privacySettings.allowMessages
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      privacySettings.allowMessages ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Allow Exchange Requests */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Allow Exchange Requests
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Allow others to request book exchanges
                  </p>
                </div>
                <button
                  onClick={() => handlePrivacyChange('allowExchangeRequests')}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                    privacySettings.allowExchangeRequests
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                      privacySettings.allowExchangeRequests ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Save Button */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSavePrivacy}
                  disabled={isSaving}
                  className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </button>

                {saveSuccess && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                    <Check className="w-4 h-4" />
                    Saved successfully
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Danger Zone */}
      {activeTab === 'danger' && (
        <div className="max-w-2xl animate-fade-in-up">
          <div className="glass-card p-8 rounded-2xl border-2 border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20">
            <h2 className="text-2xl font-bold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" />
              Danger Zone
            </h2>
            <p className="text-red-600 dark:text-red-400 mb-6">
              Dangerous actions that cannot be undone. Proceed with caution.
            </p>

            {/* Delete Account Section */}
            <div className="p-6 rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-gray-900">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">
                Delete Account
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Once you delete your account, there is no going back. Please be certain.
                This will permanently delete all your listings, saved books, and transaction history.
              </p>
              <button
                onClick={handleDeleteAccount}
                disabled={isSaving}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-xl transition-colors flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                {isSaving ? 'Deleting...' : 'Delete My Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
