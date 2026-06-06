import { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search, Heart, X, ChevronDown, Filter, ChevronRight,
  Star
} from 'lucide-react';
import {
  fetchBooks, fetchColleges, toggleBookmark, getConditionColor,
  getConditionLabel, getTrustBg, formatPrice, checkIsSaved
} from '../lib/hooks';
import type { Book, College } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { DEMO_BOOKS } from '../lib/data';

type SortOption = 'newest' | 'lowest_price' | 'highest_rating' | 'most_popular';

interface Filters {
  college: string;
  department: string;
  semester: string;
  condition: Set<string>;
  priceMin: string;
  priceMax: string;
  listingType: Set<string>;
}

export default function MarketplacePage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [books, setBooks] = useState<Book[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [itemsLoaded, setItemsLoaded] = useState(12);
  const [savedBooks, setSavedBooks] = useState<Set<string>>(new Set());
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<Filters>({
    college: '',
    department: '',
    semester: '',
    condition: new Set(),
    priceMin: '',
    priceMax: '',
    listingType: new Set(),
  });

  const [sortOpen, setSortOpen] = useState(false);

  // Load colleges on mount
  useEffect(() => {
    const loadColleges = async () => {
      try {
        const data = await fetchColleges();
        setColleges(data);
      } catch (err) {
        console.error('Error loading colleges:', err);
      }
    };
    loadColleges();
  }, []);

  // Load books when filters change
  useEffect(() => {
    const loadBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        const filterObj: any = {
          limit: 50,
          offset: 0,
        };

        if (searchQuery) filterObj.search = searchQuery;
        if (filters.college) filterObj.college = filters.college;
        if (filters.department) filterObj.department = filters.department;
        if (filters.semester) filterObj.semester = parseInt(filters.semester);
        if (filters.condition.size > 0) filterObj.condition = Array.from(filters.condition)[0];
        if (filters.listingType.size > 0) filterObj.listingType = Array.from(filters.listingType)[0];

        const { books: fetchedBooks } = await fetchBooks(filterObj);

        let finalBooks = fetchedBooks;
        if (fetchedBooks.length === 0 && !searchQuery && !filters.college && !filters.department && !filters.semester && filters.condition.size === 0 && filters.listingType.size === 0) {
          finalBooks = DEMO_BOOKS.map(db => ({
            id: db.id,
            seller_id: 'demo_seller_' + db.id,
            title: db.title,
            author: db.author,
            edition: '1st',
            subject: db.subject,
            semester: db.semester,
            condition: db.condition as any,
            original_price: db.original_price,
            selling_price: db.selling_price,
            listing_type: db.listing_type as any,
            description: 'This is a demo book description.',
            is_negotiable: true,
            is_available: true,
            views: 120,
            saves: 15,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            deleted_at: null,
            seller: {
              id: 'demo_seller_' + db.id,
              username: db.seller_name.toLowerCase().replace(/\s+/g, ''),
              full_name: db.seller_name,
              avatar_url: '',
              trust_level: db.seller_trust as any,
            },
            college: {
              id: 'demo_college',
              name: db.college,
            },
            images: [
              {
                id: 'demo_img_' + db.id,
                book_id: db.id,
                image_url: db.cover_url,
                is_cover: true,
                display_order: 0,
              }
            ]
          } as unknown as Book));
        }

        setBooks(finalBooks);

        // Load saved status for current user
        if (user && finalBooks.length > 0) {
          const savedStatus = new Set<string>();
          for (const book of finalBooks) {
            const isSaved = await checkIsSaved(user.id, book.id);
            if (isSaved) savedStatus.add(book.id);
          }
          setSavedBooks(savedStatus);
        }
      } catch (err) {
        console.error('Error loading books:', err);
        setError('Failed to load books. Please try again.');
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    loadBooks();
  }, [searchQuery, filters, user]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ search: searchQuery });
    setItemsLoaded(12);
  };

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
    setItemsLoaded(12);
  };

  const toggleCondition = (condition: string) => {
    setFilters(prev => {
      const newSet = new Set(prev.condition);
      if (newSet.has(condition)) {
        newSet.delete(condition);
      } else {
        newSet.clear();
        newSet.add(condition);
      }
      return { ...prev, condition: newSet };
    });
    setItemsLoaded(12);
  };

  const toggleListingType = (type: string) => {
    setFilters(prev => {
      const newSet = new Set(prev.listingType);
      if (newSet.has(type)) {
        newSet.delete(type);
      } else {
        newSet.clear();
        newSet.add(type);
      }
      return { ...prev, listingType: newSet };
    });
    setItemsLoaded(12);
  };

  const clearFilters = () => {
    setFilters({
      college: '',
      department: '',
      semester: '',
      condition: new Set(),
      priceMin: '',
      priceMax: '',
      listingType: new Set(),
    });
    setSearchQuery('');
    setSearchParams({});
    setItemsLoaded(12);
  };

  const toggleSaveBook = async (bookId: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      addToast('info', 'Sign in to save books');
      return;
    }

    try {
      const newSavedStatus = await toggleBookmark(user.id, bookId);
      setSavedBooks(prev => {
        const newSet = new Set(prev);
        if (newSavedStatus) {
          newSet.add(bookId);
          addToast('success', 'Book saved!');
        } else {
          newSet.delete(bookId);
          addToast('success', 'Book removed from saves');
        }
        return newSet;
      });
    } catch (err) {
      addToast('error', 'Failed to save book');
    }
  };

  // Filter books locally based on price and other client-side filters
  const filteredBooks = useMemo(() => {
    let results = [...books];

    // Price range filter (client-side since we got initial batch from server)
    if (filters.priceMin) {
      const minPrice = parseInt(filters.priceMin);
      results = results.filter(book => book.selling_price >= minPrice);
    }
    if (filters.priceMax) {
      const maxPrice = parseInt(filters.priceMax);
      results = results.filter(book => book.selling_price <= maxPrice);
    }

    // Sort
    if (sortBy === 'lowest_price') {
      results.sort((a, b) => a.selling_price - b.selling_price);
    } else if (sortBy === 'highest_rating') {
      const getTrustRank = (level: string) => {
        switch (level) {
          case 'platinum': return 4;
          case 'gold': return 3;
          case 'silver': return 2;
          case 'bronze': return 1;
          default: return 0;
        }
      };
      results.sort((a, b) => getTrustRank(b.seller?.trust_level || '') - getTrustRank(a.seller?.trust_level || ''));
    } else if (sortBy === 'most_popular') {
      results.sort((a, b) => b.views - a.views);
    }
    // 'newest' keeps order

    return results;
  }, [books, filters.priceMin, filters.priceMax, sortBy]);

  const displayedBooks = filteredBooks.slice(0, itemsLoaded);
  const hasMore = itemsLoaded < filteredBooks.length;

  const ConditionCheckboxes = () => (
    <div className="space-y-2">
      {['new', 'like_new', 'good', 'fair', 'poor'].map(condition => (
        <label key={condition} className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.condition.has(condition)}
            onChange={() => toggleCondition(condition)}
            className="w-4 h-4 rounded border-gray-300 text-primary-600 cursor-pointer"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
            {getConditionLabel(condition)}
          </span>
        </label>
      ))}
    </div>
  );

  const ListingTypeCheckboxes = () => (
    <div className="space-y-2">
      {['sell', 'exchange', 'donate', 'bundle'].map(type => (
        <label key={type} className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.listingType.has(type)}
            onChange={() => toggleListingType(type)}
            className="w-4 h-4 rounded border-gray-300 text-primary-600 cursor-pointer"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
            {type}
          </span>
        </label>
      ))}
    </div>
  );

  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* College */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          College
        </label>
        <select
          value={filters.college}
          onChange={(e) => handleFilterChange('college', e.target.value)}
          className="input-field w-full"
        >
          <option value="">All Colleges</option>
          {colleges.map(college => (
            <option key={college.id} value={college.id}>{college.name}</option>
          ))}
        </select>
      </div>

      {/* Department */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Department
        </label>
        <input
          type="text"
          placeholder="Filter by department"
          value={filters.department}
          onChange={(e) => handleFilterChange('department', e.target.value)}
          className="input-field w-full"
        />
      </div>

      {/* Semester */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Semester
        </label>
        <select
          value={filters.semester}
          onChange={(e) => handleFilterChange('semester', e.target.value)}
          className="input-field w-full"
        >
          <option value="">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
            <option key={sem} value={sem}>Semester {sem}</option>
          ))}
        </select>
      </div>

      {/* Condition */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Condition
        </label>
        <ConditionCheckboxes />
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Price Range
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.priceMin}
            onChange={(e) => handleFilterChange('priceMin', e.target.value)}
            className="input-field text-sm w-1/2"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.priceMax}
            onChange={(e) => handleFilterChange('priceMax', e.target.value)}
            className="input-field text-sm w-1/2"
          />
        </div>
      </div>

      {/* Listing Type */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Listing Type
        </label>
        <ListingTypeCheckboxes />
      </div>

      {/* Clear Filters */}
      <button
        onClick={clearFilters}
        className="w-full btn-secondary text-sm"
      >
        Clear Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      {/* Statistics Bar */}
      <div className="sticky top-16 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {loading ? 'Loading...' : `${filteredBooks.length} book${filteredBooks.length !== 1 ? 's' : ''} available`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, author, or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-12 py-4 text-lg w-full"
            />
          </div>
        </form>

        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="glass-card p-6">
              <FilterSidebar />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Top Bar with Sort and Mobile Filters */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Books
              </h1>
              <div className="flex items-center gap-3">
                {/* Sort Dropdown */}
                <div className="relative hidden sm:block">
                  <button
                    onClick={() => setSortOpen(!sortOpen)}
                    className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Sort: {sortBy === 'newest' ? 'Newest' : sortBy === 'lowest_price' ? 'Lowest Price' : sortBy === 'highest_rating' ? 'Highest Rating' : 'Most Popular'}
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {sortOpen && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setSortOpen(false)} />
                      <div className="absolute right-0 mt-2 w-48 glass-card p-2 z-40 animate-fade-in-down">
                        {(['newest', 'lowest_price', 'highest_rating', 'most_popular'] as SortOption[]).map(option => (
                          <button
                            key={option}
                            onClick={() => {
                              setSortBy(option);
                              setSortOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${
                              sortBy === option
                                ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                            }`}
                          >
                            {option === 'newest' ? 'Newest' : option === 'lowest_price' ? 'Lowest Price' : option === 'highest_rating' ? 'Highest Rating' : 'Most Popular'}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Mobile Filters Button */}
                <button
                  onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                </button>
              </div>
            </div>

            {/* Mobile Filter Sheet */}
            {mobileFiltersOpen && (
              <>
                <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileFiltersOpen(false)} />
                <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 rounded-t-3xl max-h-[80vh] overflow-y-auto animate-slide-up">
                  <div className="p-6 max-w-md">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Filters</h2>
                      <button
                        onClick={() => setMobileFiltersOpen(false)}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <FilterSidebar />
                  </div>
                </div>
              </>
            )}

            {/* Error State */}
            {error && (
              <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                <p className="text-sm text-amber-800 dark:text-amber-200">{error}</p>
              </div>
            )}

            {/* Loading Skeleton */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="glass-card overflow-hidden">
                    <div className="h-48 bg-gray-200 dark:bg-gray-700 animate-pulse" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 animate-pulse" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredBooks.length === 0 ? (
              /* Empty State */
              <div className="text-center py-16">
                <div className="mb-4">
                  <Search className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  No books found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Try adjusting your search or filters to find what you're looking for
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-4 btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                {/* Book Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-stagger">
                  {displayedBooks.map(book => (
                    <Link
                      key={book.id}
                      to={`/book/${book.id}`}
                      className="group"
                    >
                      <div className="glass-card-hover h-full flex flex-col overflow-hidden">
                        {/* Image Container */}
                        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-950 dark:to-accent-950">
                          {book.images && book.images.length > 0 ? (
                            <img
                              src={book.images[0].image_url}
                              alt={book.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-4xl font-bold text-primary-400/50">
                                {book.title.charAt(0)}
                              </span>
                            </div>
                          )}
                          {/* Save Button */}
                          <button
                            onClick={(e) => toggleSaveBook(book.id, e)}
                            className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-gray-800/90 rounded-full hover:bg-white dark:hover:bg-gray-700 transition-colors"
                          >
                            <Heart
                              className={`w-5 h-5 transition-colors ${
                                savedBooks.has(book.id)
                                  ? 'fill-error-500 text-error-500'
                                  : 'text-gray-600 dark:text-gray-400'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Content */}
                        <div className="flex flex-col flex-1 p-4">
                          {/* Title & Author */}
                          <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                            {book.title}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate mb-3">
                            {book.author}
                          </p>

                          {/* Badges */}
                          <div className="flex flex-wrap gap-2 mb-3">
                            <span className="badge-accent text-xs">
                              {book.subject}
                            </span>
                            <span className={`badge ${getConditionColor(book.condition)} text-xs`}>
                              {getConditionLabel(book.condition)}
                            </span>
                          </div>

                          {/* Price */}
                          <div className="mb-3">
                            {book.listing_type === 'donate' ? (
                              <p className="text-lg font-bold text-success-600 dark:text-success-400">
                                Free
                              </p>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-400 dark:text-gray-500 line-through">
                                  {formatPrice(book.original_price)}
                                </span>
                                <span className="text-lg font-bold text-success-600 dark:text-success-400">
                                  {formatPrice(book.selling_price)}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Seller */}
                          <div className="mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                              {book.seller?.full_name || 'Unknown Seller'}
                            </p>
                            {book.seller && (
                              <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${getTrustBg(book.seller.trust_level)}`}>
                                {book.seller.trust_level}
                              </span>
                            )}
                          </div>

                          {/* College */}
                          {book.college && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                              {book.college.name}
                            </p>
                          )}

                          {/* Action Button */}
                          <button className="w-full btn-primary text-sm py-2">
                            View Details
                          </button>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Load More Button */}
                {hasMore && (
                  <div className="mt-12 text-center">
                    <button
                      onClick={() => setItemsLoaded(prev => prev + 12)}
                      className="btn-secondary"
                    >
                      Load More Books
                    </button>
                  </div>
                )}

                {/* Results Summary */}
                {displayedBooks.length > 0 && (
                  <div className="mt-12 text-center text-sm text-gray-600 dark:text-gray-400">
                    Showing {displayedBooks.length} of {filteredBooks.length} books
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
