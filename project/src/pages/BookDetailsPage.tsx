import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart, MessageCircle, Flag, Star, ArrowLeft, Check, AlertCircle, Loader
} from 'lucide-react';
import {
  fetchBookById, checkIsSaved, toggleBookmark, insertReport,
  getConditionColor, getConditionLabel, getTrustBg, formatPrice,
  formatRelativeTime, fetchBooks
} from '../lib/hooks';
import type { Book, Report } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';

type ReportReason = 'inappropriate' | 'misleading' | 'contact_info' | 'prohibited' | 'other';

export default function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [similarBooks, setSimilarBooks] = useState<Book[]>([]);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('inappropriate');
  const [reportDescription, setReportDescription] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  // Load book on mount
  useEffect(() => {
    const loadBook = async () => {
      setLoading(true);
      setError(null);
      try {
        const fetchedBook = await fetchBookById(id || '');

        if (!fetchedBook) {
          setError('Book not found');
          setLoading(false);
          return;
        }

        setBook(fetchedBook);

        // Check if saved
        if (user) {
          const saved = await checkIsSaved(user.id, fetchedBook.id);
          setIsSaved(saved);
        }

        // Load similar books
        try {
          const { books: similar } = await fetchBooks({
            department: fetchedBook.department_id || undefined,
            limit: 4,
          });
          setSimilarBooks(similar.filter(b => b.id !== fetchedBook.id).slice(0, 4));
        } catch {
          setSimilarBooks([]);
        }
      } catch (err) {
        console.error('Error loading book:', err);
        setError('Failed to load book');
      } finally {
        setLoading(false);
      }
    };

    if (id) loadBook();
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!user) {
      addToast('info', 'Sign in to save books');
      return;
    }

    try {
      const newStatus = await toggleBookmark(user.id, book!.id);
      setIsSaved(newStatus);
      addToast('success', newStatus ? 'Book saved!' : 'Book removed from saves');
    } catch (err) {
      addToast('error', 'Failed to save book');
    }
  };

  const handleNavigateToMessages = (action: 'buy' | 'exchange' | 'donate') => {
    if (!user) {
      addToast('info', 'Sign in to contact seller');
      return;
    }
    if (!book) return;

    // Navigate to messages with book context
    navigate(`/messages?book_id=${book.id}&action=${action}`);
  };

  const handleSubmitReport = async () => {
    if (!user || !book) return;

    setReportSubmitting(true);
    try {
      await insertReport({
        reporter_id: user.id,
        reference_id: book.id,
        reference_type: 'book',
        reason: reportReason,
        description: reportDescription,
        status: 'pending',
      } as Partial<Report>);

      addToast('success', 'Report submitted. Thank you for keeping BookBridge safe!');
      setReportModalOpen(false);
      setReportReason('inappropriate');
      setReportDescription('');
    } catch (err) {
      addToast('error', 'Failed to submit report');
    } finally {
      setReportSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 animate-spin text-primary-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading book details...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-error-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Book Not Found
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {error || "The book you're looking for doesn't exist or has been removed."}
            </p>
            <button
              onClick={() => navigate('/marketplace')}
              className="btn-primary"
            >
              Back to Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  const calculateSavings = (): number => {
    if (book.listing_type === 'donate') return 100;
    return Math.round(
      ((book.original_price - book.selling_price) / book.original_price) * 100
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 mb-8 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          {/* Left Column - Book Details (2/3) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Book Image Gallery */}
            <div className="glass-card overflow-hidden">
              <div className="relative h-96 bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-950 dark:to-accent-950 flex items-center justify-center rounded-2xl overflow-hidden">
                {book.images && book.images.length > 0 ? (
                  <img
                    src={book.images[0].image_url}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    <div className="text-6xl font-bold text-primary-400/50">
                      {book.title.charAt(0)}
                    </div>
                    <p className="text-primary-400/50 mt-4">{book.title}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Book Information Section */}
            <div className="space-y-6">
              {/* Title & Author */}
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {book.title}
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  by {book.author}
                </p>
              </div>

              {/* Badges Section */}
              <div className="flex flex-wrap gap-2">
                <span className="badge-accent text-sm">
                  {book.subject}
                </span>
                <span className={`badge ${getConditionColor(book.condition)} text-sm`}>
                  {getConditionLabel(book.condition)}
                </span>
                {book.is_negotiable && (
                  <span className="badge-warning text-sm">
                    Negotiable
                  </span>
                )}
              </div>

              {/* Book Metadata */}
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Edition</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {book.edition || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Semester</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    Sem {book.semester}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Department</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {book.department?.name || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Listing Type</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 capitalize">
                    {book.listing_type}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  Description
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {book.description || `This is a ${getConditionLabel(book.condition)} copy of "${book.title}" by ${book.author}. Perfect for students looking for quality study materials at affordable prices.`}
                </p>
              </div>

              {/* Pricing Section */}
              <div className="glass-card p-6 bg-gradient-to-br from-primary-50/50 to-accent-50/50 dark:from-primary-900/20 dark:to-accent-900/20">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Original Price</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 line-through">
                      {formatPrice(book.original_price)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {book.listing_type === 'donate' ? 'Donation' : 'Your Price'}
                    </p>
                    <p className="text-2xl font-bold text-success-600 dark:text-success-400">
                      {book.listing_type === 'donate' ? 'Free' : formatPrice(book.selling_price)}
                    </p>
                  </div>
                </div>
                {book.listing_type !== 'donate' && (
                  <p className="mt-4 text-sm text-success-600 dark:text-success-400 font-medium">
                    Save {calculateSavings()}% from original price
                  </p>
                )}
              </div>
            </div>

            {/* Seller Profile Card */}
            {book.seller && (
              <div className="glass-card p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  About the Seller
                </h2>
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                    {book.seller.full_name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <Link
                      to={`/profile/${book.seller.username}`}
                      className="text-lg font-semibold text-gray-900 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {book.seller.full_name}
                    </Link>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      @{book.seller.username}
                    </p>
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getTrustBg(book.seller.trust_level)}`}>
                        {book.seller.trust_level.charAt(0).toUpperCase() + book.seller.trust_level.slice(1)}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {book.seller.books_sold} books sold
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Response rate: {book.seller.response_rate}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Similar Books */}
            {similarBooks.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                  Similar Books
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {similarBooks.map(similarBook => (
                    <Link
                      key={similarBook.id}
                      to={`/book/${similarBook.id}`}
                      className="group glass-card-hover overflow-hidden"
                    >
                      <div className="aspect-square bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-950 dark:to-accent-950 overflow-hidden flex items-center justify-center mb-3">
                        {similarBook.images && similarBook.images.length > 0 ? (
                          <img
                            src={similarBook.images[0].image_url}
                            alt={similarBook.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <span className="text-3xl font-bold text-primary-400/50">
                            {similarBook.title.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div className="p-3">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate group-hover:text-primary-600 dark:group-hover:text-primary-400">
                          {similarBook.title}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-2">
                          {similarBook.author}
                        </p>
                        <p className="text-sm font-bold text-success-600 dark:text-success-400">
                          {formatPrice(similarBook.selling_price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Actions Sidebar (1/3) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Price Card */}
              <div className="glass-card p-6 bg-gradient-to-br from-primary-50/50 to-accent-50/50 dark:from-primary-900/20 dark:to-accent-900/20">
                <div className="mb-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Price</p>
                  {book.listing_type === 'donate' ? (
                    <p className="text-4xl font-bold text-success-600 dark:text-success-400">Free</p>
                  ) : (
                    <>
                      <p className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                        {formatPrice(book.selling_price)}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-through mt-1">
                        {formatPrice(book.original_price)}
                      </p>
                    </>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  {book.listing_type === 'sell' && (
                    <button
                      onClick={() => handleNavigateToMessages('buy')}
                      className="w-full btn-primary"
                    >
                      Buy Now
                    </button>
                  )}

                  {book.listing_type === 'exchange' && (
                    <button
                      onClick={() => handleNavigateToMessages('exchange')}
                      className="w-full btn-primary"
                    >
                      Request Exchange
                    </button>
                  )}

                  {book.listing_type === 'donate' && (
                    <button
                      onClick={() => handleNavigateToMessages('donate')}
                      className="w-full btn-primary"
                    >
                      Request for Free
                    </button>
                  )}

                  <button
                    onClick={() => handleNavigateToMessages('buy')}
                    className="w-full btn-secondary flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message Seller
                  </button>
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={handleToggleSave}
                className={`w-full py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                  isSaved
                    ? 'bg-error-100 dark:bg-error-900/30 text-error-700 dark:text-error-300 hover:bg-error-200 dark:hover:bg-error-900/50'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save Book'}
              </button>

              {/* Report Button */}
              <button
                onClick={() => setReportModalOpen(true)}
                className="w-full py-3 rounded-xl font-medium transition-colors bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center gap-2"
              >
                <Flag className="w-5 h-5" />
                Report
              </button>

              {/* Book Stats */}
              <div className="glass-card p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Views</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{book.views}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Saves</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{book.saves}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Listed</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {formatRelativeTime(book.created_at)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportModalOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setReportModalOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="glass-card max-w-md w-full p-6 animate-fade-in">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                Report This Book
              </h2>

              <div className="space-y-4">
                {/* Reason Dropdown */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Reason
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value as ReportReason)}
                    className="input-field w-full"
                  >
                    <option value="inappropriate">Inappropriate Content</option>
                    <option value="misleading">Misleading Information</option>
                    <option value="contact_info">Contact Information Exposed</option>
                    <option value="prohibited">Prohibited Item</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Please provide details..."
                    className="input-field w-full h-24 resize-none"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setReportModalOpen(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitReport}
                    disabled={reportSubmitting}
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    {reportSubmitting ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Flag className="w-4 h-4" />
                        Submit Report
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
