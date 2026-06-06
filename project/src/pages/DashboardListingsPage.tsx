import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { fetchUserBooks, softDeleteBook, getConditionColor, getConditionLabel, formatPrice } from '../lib/hooks';
import type { Book } from '../lib/types';
import {
  Plus, Eye, Heart, Edit, Trash2, Star, BookOpen, AlertCircle, Loader
} from 'lucide-react';

export default function DashboardListingsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [isAnimated, setIsAnimated] = useState(false);
  const [listings, setListings] = useState<Book[]>([]);
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'views'>('recent');
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsAnimated(true);
  }, []);

  useEffect(() => {
    const loadListings = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        setError(null);
        const books = await fetchUserBooks(user.id);
        setListings(books);
      } catch (err) {
        console.error('Failed to load listings:', err);
        setError('Failed to load your listings');
      } finally {
        setIsLoading(false);
      }
    };

    loadListings();
  }, [user?.id]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;

    setIsDeleting(id);
    try {
      await softDeleteBook(id);
      setListings(prev => prev.filter(book => book.id !== id));
      addToast('success', 'Listing deleted successfully');
    } catch (err) {
      console.error('Failed to delete listing:', err);
      addToast('error', 'Failed to delete listing');
    } finally {
      setIsDeleting(null);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 dark:border-primary-800 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading your listings...</p>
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
            My Listings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage all your book listings
          </p>
          {error && (
            <div className="mt-2 flex items-start gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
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

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-center text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs mb-1">Views</p>
                      <p className="font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {book.views}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs mb-1">Saves</p>
                      <p className="font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-1">
                        <Heart className="w-3.5 h-3.5" />
                        {book.saves}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to={`/sell?edit=${book.id}`}
                      className="flex-1 btn-secondary px-3 py-2 text-sm rounded-lg flex items-center justify-center gap-2 transition-all duration-300 hover:shadow-md"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(book.id)}
                      disabled={isDeleting === book.id}
                      className="flex-1 px-3 py-2 text-sm rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 font-medium transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isDeleting === book.id ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      {isDeleting === book.id ? 'Deleting...' : 'Delete'}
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
