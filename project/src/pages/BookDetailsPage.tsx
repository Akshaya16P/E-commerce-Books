import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Flag,
  Star,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { DEMO_BOOKS } from '../lib/data';

type Book = typeof DEMO_BOOKS[0];

interface ExtendedBook extends Book {
  description?: string;
  is_negotiable?: boolean;
  is_verified?: boolean;
  books_sold?: number;
  exchanges_completed?: number;
}

export default function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);

  const book: ExtendedBook | undefined = DEMO_BOOKS.find(b => b.id === id) as ExtendedBook;

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Book Not Found
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              The book you're looking for doesn't exist or has been removed.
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

  const getConditionColor = (condition: string): string => {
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

  const getConditionLabel = (condition: string): string => {
    return condition === 'like_new' ? 'Like New' : condition.charAt(0).toUpperCase() + condition.slice(1);
  };

  const getTrustColor = (trust: string): string => {
    switch (trust) {
      case 'bronze':
        return 'trust-bronze';
      case 'silver':
        return 'trust-silver';
      case 'gold':
        return 'trust-gold';
      case 'platinum':
        return 'trust-platinum';
      default:
        return '';
    }
  };

  const getTrustStars = (trust: string): number => {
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

  const getSimilarBooks = (currentBook: ExtendedBook): ExtendedBook[] => {
    return DEMO_BOOKS.filter(
      (b) =>
        b.id !== currentBook.id &&
        (b.department === currentBook.department || b.semester === currentBook.semester)
    )
      .slice(0, 4) as ExtendedBook[];
  };

  const calculateSavings = (): number => {
    if (book.listing_type === 'donate') return 100;
    return Math.round(
      ((book.original_price - book.selling_price) / book.original_price) * 100
    );
  };

  const getInitial = (): string => {
    return book.seller_name.charAt(0).toUpperCase();
  };

  const similarBooks = getSimilarBooks(book);

  const description =
    book.description ||
    `This is a ${getConditionLabel(book.condition)} copy of "${book.title}" by ${book.author}. ` +
    `The book covers the ${book.subject} curriculum for ${book.department} ${book.semester}${book.semester === 1 ? 'st' : book.semester === 2 ? 'nd' : book.semester === 3 ? 'rd' : 'th'} semester. ` +
    `Perfect for students looking for quality study materials at affordable prices.`;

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
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    <div className="text-6xl font-bold text-primary-400/50">
                      {getInitial()}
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
              </div>

              {/* Book Metadata */}
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Department</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {book.department}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Semester</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {book.semester}
                  </p>
                </div>
              </div>

              {/* Condition Indicator */}
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Condition
                </p>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    book.condition === 'new'
                      ? 'bg-success-500'
                      : book.condition === 'like_new'
                      ? 'bg-accent-500'
                      : book.condition === 'good'
                      ? 'bg-primary-500'
                      : book.condition === 'fair'
                      ? 'bg-warning-500'
                      : 'bg-error-500'
                  }`} />
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {getConditionLabel(book.condition)}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Description
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {description}
                </p>
              </div>

              {/* Listing Type Badges */}
              <div className="flex flex-wrap gap-2">
                {book.listing_type === 'sell' && (
                  <span className="badge-primary text-sm font-medium">For Sale</span>
                )}
                {book.listing_type === 'exchange' && (
                  <span className="badge-accent text-sm font-medium">For Exchange</span>
                )}
                {book.listing_type === 'donate' && (
                  <span className="badge-success text-sm font-medium">Free to Take</span>
                )}
                {book.is_negotiable && (
                  <span className="badge-warning text-sm font-medium">
                    Price Negotiable
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sticky Sidebar (1/3) */}
          <div className="lg:col-span-1">
            <div className="space-y-4 sticky top-24">
              {/* Price Card */}
              <div className="glass-card p-6">
                <div className="space-y-4">
                  {book.listing_type === 'donate' ? (
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        This is free
                      </p>
                      <p className="text-3xl font-bold text-success-600 dark:text-success-400">
                        Free
                      </p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                          Original Price
                        </p>
                        <p className="text-sm font-medium text-gray-400 line-through">
                          Rs {book.original_price}
                        </p>
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Selling Price
                        </p>
                        <p className="text-4xl font-bold text-success-600 dark:text-success-400">
                          Rs {book.selling_price}
                        </p>
                      </div>

                      <div className="flex items-center justify-between bg-success-50 dark:bg-success-950/30 rounded-lg px-3 py-2">
                        <span className="text-sm font-medium text-success-700 dark:text-success-300">
                          You Save
                        </span>
                        <span className="badge-success text-sm font-bold">
                          {calculateSavings()}%
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {book.listing_type === 'sell' && (
                  <button className="w-full btn-primary py-3">
                    Buy Now
                  </button>
                )}
                {book.listing_type === 'exchange' && (
                  <button className="w-full btn-outline py-3">
                    Request Exchange
                  </button>
                )}
                {book.listing_type === 'donate' && (
                  <button className="w-full btn-primary py-3 bg-success-600 hover:bg-success-700 border-0">
                    Request for Free
                  </button>
                )}

                <button className="w-full btn-secondary py-3">
                  <MessageCircle className="w-4 h-4" />
                  Message Seller
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={() => setIsSaved(!isSaved)}
                    className="flex-1 btn-ghost py-3"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isSaved
                          ? 'fill-error-500 text-error-500'
                          : 'text-gray-600 dark:text-gray-400'
                      }`}
                    />
                  </button>
                  <button className="flex-1 btn-ghost py-3">
                    <Flag className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Report Link */}
              <button className="w-full text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 py-2 transition-colors">
                Report this listing
              </button>

              {/* Seller Profile Card */}
              <div className="glass-card p-6 space-y-4">
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-bold text-xl">
                      {getInitial()}
                    </div>
                    {book.is_verified && (
                      <div className="absolute -bottom-1 -right-1 bg-success-500 rounded-full p-1">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Seller Info */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      {book.seller_name}
                    </h3>
                    <div className="flex items-center gap-1 mt-1 mb-2">
                      {Array.from({ length: getTrustStars(book.seller_trust) }).map(
                        (_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 fill-current ${getTrustColor(
                              book.seller_trust
                            )}`}
                          />
                        )
                      )}
                      <span
                        className={`text-xs font-medium capitalize ml-1 ${getTrustColor(
                          book.seller_trust
                        )}`}
                      >
                        {book.seller_trust}
                      </span>
                    </div>
                    {book.is_verified && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-success-600 dark:text-success-400">
                        <Check className="w-3 h-3" />
                        Verified Student
                      </span>
                    )}
                  </div>
                </div>

                {/* College & Stats */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {book.college}
                    </span>
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Books Sold</p>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {book.books_sold || Math.floor(Math.random() * 50) + 5}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Exchanges</p>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {book.exchanges_completed || Math.floor(Math.random() * 20) + 2}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/profile/${book.seller_name.toLowerCase().replace(/\s+/g, '-')}`}
                    className="w-full block text-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 py-2 transition-colors"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Books Section */}
        {similarBooks.length > 0 && (
          <div className="mt-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              Similar Books
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarBooks.map((similarBook) => (
                <Link
                  key={similarBook.id}
                  to={`/book/${similarBook.id}`}
                  className="group"
                >
                  <div className="glass-card-hover h-full flex flex-col overflow-hidden">
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden bg-gray-200 dark:bg-gray-700">
                      <img
                        src={similarBook.cover_url}
                        alt={similarBook.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex flex-col flex-1 p-4">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {similarBook.title}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate mb-3">
                        {similarBook.author}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="badge-accent text-xs">
                          {similarBook.subject}
                        </span>
                        <span
                          className={`badge ${getConditionColor(
                            similarBook.condition
                          )} text-xs`}
                        >
                          {getConditionLabel(similarBook.condition)}
                        </span>
                      </div>

                      <div className="mt-auto">
                        {similarBook.listing_type === 'donate' ? (
                          <p className="text-lg font-bold text-success-600 dark:text-success-400">
                            Free
                          </p>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400 dark:text-gray-500 line-through">
                              Rs {similarBook.original_price}
                            </span>
                            <span className="text-lg font-bold text-success-600 dark:text-success-400">
                              Rs {similarBook.selling_price}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
