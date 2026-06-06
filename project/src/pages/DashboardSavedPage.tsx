import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { fetchSavedBooks, toggleBookmark, getConditionColor, getConditionLabel, formatPrice } from '../lib/hooks';
import type { Book } from '../lib/types';
import {
  Heart, Bookmark, Star, ShoppingCart, AlertCircle, Loader
} from 'lucide-react';

export default function DashboardSavedPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [isAnimated, setIsAnimated] = useState(false);
  const [savedBooks, setSavedBooks] = useState<Book[]>([]);
  const [filterCondition, setFilterCondition] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsAnimated(true);
  }, []);

  useEffect(() => {
    const loadSavedBooks = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        setError(null);
        const books = await fetchSavedBooks(user.id);
        setSavedBooks(books);
      } catch (err) {
        console.error('Failed to load saved books:', err);
        setError('Failed to load saved books');
      } finally {
        setIsLoading(false);
      }
    };

    loadSavedBooks();
  }, [user?.id]);

  const handleRemove = async (id: string) => {
    if (!user?.id) return;
    setIsRemoving(id);
    try {
      await toggleBookmark(user.id, id);
      setSavedBooks(prev => prev.filter(book => book.id !== id));
      addToast('success', 'Removed from saved books');
    } catch (err) {
      console.error('Failed to remove saved book:', err);
      addToast('error', 'Failed to remove from saved books');
    } finally {
      setIsRemoving(null);
    }
  };


  const filteredBooks = filterCondition === 'all'
    ? savedBooks
    : savedBooks.filter(book => book.condition === filterCondition);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading saved books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`transition-all duration-500 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Saved Books
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Your collection of bookmarked books
          </p>
          {error && (
            <div className="mt-2 flex items-start gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>
        <span className="px-4 py-2 rounded-full bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 font-semibold">
          {savedBooks.length} saved
        </span>
      </div>

      {/* Filter Tabs */}
      {savedBooks.length > 0 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 animate-fade-in-down" style={{ animationDelay: '100ms' }}>
          <button
            onClick={() => setFilterCondition('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-300 ${
              filterCondition === 'all'
                ? 'bg-primary-600 dark:bg-primary-700 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
            }`}
          >
            All ({savedBooks.length})
          </button>
          {['new', 'like_new', 'good', 'fair', 'poor'].map(condition => {
            const count = savedBooks.filter(b => b.condition === condition).length;
            return count > 0 ? (
              <button
                key={condition}
                onClick={() => setFilterCondition(condition)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                  filterCondition === condition
                    ? 'bg-primary-600 dark:bg-primary-700 text-white shadow-lg'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
                }`}
              >
                {condition.replace('_', ' ')} ({count})
              </button>
            ) : null;
          })}
        </div>
      )}

      {/* Empty State */}
      {savedBooks.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <div className="mb-4">
            <Heart className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No saved books yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start saving books you're interested in from the marketplace
          </p>
          <Link
            to="/marketplace"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Bookmark className="w-4 h-4" />
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <>
          {/* Books Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-stagger">
            {filteredBooks.map((book, index) => (
              <Link
                key={book.id}
                to={`/book/${book.id}`}
                className="group"
              >
                <div
                  className="glass-card rounded-2xl overflow-hidden h-full flex flex-col hover:shadow-lg transition-all duration-300 transform hover:scale-105 animate-fade-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Image Container */}
                  <div className="relative h-48 overflow-hidden bg-gray-200 dark:bg-gray-700">
                    <img
                      src={book.cover_url}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Remove Button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleRemove(book.id);
                      }}
                      disabled={isRemoving === book.id}
                      className="absolute top-3 right-3 p-2.5 bg-white/90 dark:bg-gray-800/90 rounded-full hover:bg-white dark:hover:bg-gray-700 transition-colors shadow-md disabled:opacity-50"
                    >
                      {isRemoving === book.id ? (
                        <Loader className="w-5 h-5 animate-spin text-red-500" />
                      ) : (
                        <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                      )}
                    </button>
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1 p-4">
                    {/* Title */}
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {book.title}
                    </h3>

                    {/* Author */}
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {book.author}
                    </p>

                    {/* Condition Badge */}
                    <div className="mb-3">
                      <span className={`badge text-xs ${getConditionColor(book.condition)}`}>
                        {getConditionLabel(book.condition)}
                      </span>
                    </div>

                    {/* Price */}
                    <div className="mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                      {book.listing_type === 'donate' ? (
                        <p className="text-lg font-bold text-green-600 dark:text-green-400">
                          Free
                        </p>
                      ) : (
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                            {formatPrice(book.original_price)}
                          </span>
                          <span className="text-lg font-bold text-green-600 dark:text-green-400">
                            {formatPrice(book.selling_price)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Seller Info */}
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        {book.seller?.full_name || 'Unknown Seller'}
                      </p>
                      {book.seller && (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: Math.ceil(book.seller.trust_score / 20) }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current text-yellow-500" />
                          ))}
                          <span className="text-xs font-medium capitalize text-gray-600 dark:text-gray-400">
                            {book.seller.trust_level}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <Link
                      to={`/book/${book.id}`}
                      className="w-full btn-primary text-sm py-2 flex items-center justify-center gap-2 rounded-lg mt-auto transition-all duration-300"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      View Details
                    </Link>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Results Summary */}
          {filteredBooks.length > 0 && (
            <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
              Showing {filteredBooks.length} of {savedBooks.length} saved book{savedBooks.length !== 1 ? 's' : ''}
            </div>
          )}

          {/* No results for filter */}
          {filteredBooks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">
                No saved books with "{filterCondition}" condition
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
