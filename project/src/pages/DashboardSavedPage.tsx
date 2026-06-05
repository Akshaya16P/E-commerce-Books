import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { DEMO_BOOKS } from '../lib/data';
import {
  Heart, Bookmark, Star, ShoppingCart
} from 'lucide-react';

type Book = typeof DEMO_BOOKS[0];

export default function DashboardSavedPage() {
  const { profile } = useAuth();
  const [isAnimated, setIsAnimated] = useState(false);
  const [savedBooks, setSavedBooks] = useState<Book[]>([]);
  const [filterCondition, setFilterCondition] = useState<string>('all');

  useEffect(() => {
    setIsAnimated(true);
    // Use middle books as demo saved books
    setSavedBooks(DEMO_BOOKS.slice(2, 8));
  }, []);

  const handleRemove = (id: string) => {
    setSavedBooks(prev => prev.filter(book => book.id !== id));
  };

  const getTrustStars = (trust: string) => {
    switch (trust) {
      case 'bronze':
        return 2;
      case 'silver':
        return 3;
      case 'gold':
        return 4;
      case 'platinum':
        return 5;
      default:
        return 1;
    }
  };

  const getTrustColor = (trust: string) => {
    switch (trust) {
      case 'bronze':
        return 'text-orange-500';
      case 'silver':
        return 'text-gray-500';
      case 'gold':
        return 'text-yellow-500';
      case 'platinum':
        return 'text-cyan-500';
      default:
        return 'text-gray-400';
    }
  };

  const getConditionBadgeColor = (condition: string) => {
    switch (condition) {
      case 'new':
        return 'badge-success';
      case 'like_new':
        return 'badge-accent';
      case 'good':
        return 'badge-primary';
      case 'fair':
        return 'badge-warning';
      case 'poor':
        return 'badge-error';
      default:
        return 'badge-primary';
    }
  };

  const filteredBooks = filterCondition === 'all'
    ? savedBooks
    : savedBooks.filter(book => book.condition === filterCondition);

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
                      className="absolute top-3 right-3 p-2.5 bg-white/90 dark:bg-gray-800/90 rounded-full hover:bg-white dark:hover:bg-gray-700 transition-colors shadow-md"
                    >
                      <Heart className="w-5 h-5 fill-error-500 text-error-500" />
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
                      <span className={`badge text-xs ${getConditionBadgeColor(book.condition)}`}>
                        {book.condition.replace('_', ' ')}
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
                            Rs {book.original_price}
                          </span>
                          <span className="text-lg font-bold text-green-600 dark:text-green-400">
                            Rs {book.selling_price}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Seller Info */}
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        {book.seller_name}
                      </p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: getTrustStars(book.seller_trust) }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 fill-current ${getTrustColor(book.seller_trust)}`} />
                        ))}
                        <span className={`text-xs font-medium capitalize ${getTrustColor(book.seller_trust)}`}>
                          {book.seller_trust}
                        </span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                      }}
                      className="w-full btn-primary text-sm py-2 flex items-center justify-center gap-2 rounded-lg mt-auto transition-all duration-300"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      View Details
                    </button>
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
