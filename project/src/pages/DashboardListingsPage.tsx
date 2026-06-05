import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { DEMO_BOOKS } from '../lib/data';
import {
  Plus, Eye, Heart, Edit, Trash2, Star, BookOpen
} from 'lucide-react';

type Book = typeof DEMO_BOOKS[0];

export default function DashboardListingsPage() {
  const { profile } = useAuth();
  const [isAnimated, setIsAnimated] = useState(false);
  const [listings, setListings] = useState<Book[]>([]);
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'views'>('recent');

  useEffect(() => {
    setIsAnimated(true);
    // Use first 4 books as demo listings
    setListings(DEMO_BOOKS.slice(0, 4));
  }, []);

  const handleDelete = (id: string) => {
    setListings(prev => prev.filter(book => book.id !== id));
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

  const getListingTypeBadge = (type: string) => {
    switch (type) {
      case 'sell':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300';
      case 'exchange':
        return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300';
      case 'donate':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      case 'bundle':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className={`transition-all duration-500 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            My Listings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage all your book listings
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="px-3 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-semibold">
            {listings.length} listing{listings.length !== 1 ? 's' : ''}
          </span>
          <Link
            to="/sell"
            className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 hover:shadow-lg whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            List a Book
          </Link>
        </div>
      </div>

      {/* Sort Options */}
      <div className="flex gap-2 mb-6 animate-fade-in-down" style={{ animationDelay: '100ms' }}>
        {(['recent', 'popular', 'views'] as const).map(option => (
          <button
            key={option}
            onClick={() => setSortBy(option)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              sortBy === option
                ? 'bg-primary-600 dark:bg-primary-700 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-500'
            }`}
          >
            {option === 'recent' ? 'Most Recent' : option === 'popular' ? 'Most Popular' : 'Most Views'}
          </button>
        ))}
      </div>

      {/* Empty State */}
      {listings.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl">
          <div className="mb-4">
            <BookOpen className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No listings yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start selling your textbooks to other students
          </p>
          <Link
            to="/sell"
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <>
          {/* Listings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-stagger">
            {listings.map((book, index) => (
              <div
                key={book.id}
                className="glass-card rounded-2xl overflow-hidden group hover:shadow-lg transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Image Container */}
                <div className="relative h-48 overflow-hidden bg-gray-200 dark:bg-gray-700">
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Status Badge */}
                  <div className="absolute top-3 right-3 px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-full">
                    Available
                  </div>

                  {/* Listing Type Badge */}
                  <div className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-lg text-xs font-semibold ${getListingTypeBadge(book.listing_type)}`}>
                    {book.listing_type.charAt(0).toUpperCase() + book.listing_type.slice(1)}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  {/* Title & Author */}
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
                    {book.title}
                  </h3>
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

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-center text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs mb-1">Views</p>
                      <p className="font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        342
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs mb-1">Saves</p>
                      <p className="font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-1">
                        <Heart className="w-3.5 h-3.5" />
                        87
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to={`/listings/${book.id}/edit`}
                      className="flex-1 btn-secondary px-3 py-2 text-sm rounded-lg flex items-center justify-center gap-2 transition-all duration-300 hover:shadow-md"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="flex-1 px-3 py-2 text-sm rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 font-medium transition-all duration-300 flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More or Summary */}
          <div className="mt-12 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing {listings.length} of {listings.length} listings
            </p>
          </div>
        </>
      )}
    </div>
  );
}
