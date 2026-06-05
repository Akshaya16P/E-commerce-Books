import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, AlertCircle, CheckCircle, Loader, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!email.trim()) {
        setError('Please enter your email address');
        setIsLoading(false);
        return;
      }

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) {
        throw resetError;
      }

      setIsSubmitted(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send reset email';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero gradient-mesh dark:gradient-mesh-dark p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="glass-card p-8 sm:p-10">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="p-3 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl shadow-lg">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
          </div>

          {!isSubmitted ? (
            <>
              {/* Heading */}
              <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-2">
                Reset your password
              </h1>
              <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
                Enter your email address and we'll send you a link to reset your password
              </p>

              {/* Error Message */}
              {error && (
                <div className="animate-fade-in-up mb-6 p-4 bg-error-50 dark:bg-error-950/30 border border-error-200 dark:border-error-800 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-error-600 dark:text-error-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-error-700 dark:text-error-300">{error}</p>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Sending email...
                    </>
                  ) : (
                    'Send reset email'
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              {/* Success State */}
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-success-100 dark:bg-success-950/30 rounded-full">
                  <CheckCircle className="w-8 h-8 text-success-600 dark:text-success-400" />
                </div>
              </div>

              <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-3">
                Check your email
              </h1>
              <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
                We've sent a password reset link to <span className="font-semibold text-gray-900 dark:text-white">{email}</span>.
                Click the link in the email to reset your password.
              </p>

              <div className="p-4 bg-warning-50 dark:bg-warning-950/20 border border-warning-200 dark:border-warning-800 rounded-xl mb-8">
                <p className="text-sm text-warning-800 dark:text-warning-300">
                  <span className="font-semibold">Didn't receive the email?</span> Check your spam folder or try resetting with a different email address.
                </p>
              </div>
            </>
          )}

          {/* Back to Login Link */}
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors mt-6 w-full justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </div>

        {/* Footer Text */}
        <p className="text-center text-xs text-gray-500 dark:text-gray-500 mt-6">
          Need help? Contact our support team
        </p>
      </div>
    </div>
  );
}
