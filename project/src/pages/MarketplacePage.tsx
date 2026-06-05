import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import {
  Search, Heart, X, ChevronDown, Filter, ChevronRight,
  Star
} from 'lucide-react';
import { DEMO_BOOKS, COLLEGES_LIST, DEPARTMENTS_LIST } from '../lib/data';

type Book = typeof DEMO_BOOKS[0];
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
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [itemsLoaded, setItemsLoaded] = useState(8);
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ search: searchQuery });
  };

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const toggleCondition = (condition: string) => {
    setFilters(prev => {
      const newSet = new Set(prev.condition);
      if (newSet.has(condition)) {
        newSet.delete(condition);
      } else {
        newSet.add(condition);
      }
      return { ...prev, condition: newSet };
    });
  };

  const toggleListingType = (type: string) => {
    setFilters(prev => {
      const newSet = new Set(prev.listingType);
      if (newSet.has(type)) {
        newSet.delete(type);
      } else {
        newSet.add(type);
      }
      return { ...prev, listingType: newSet };
    });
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
  };

  const toggleSaveBook = (bookId: string) => {
    setSavedBooks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(bookId)) {
        newSet.delete(bookId);
      } else {
        newSet.add(bookId);
      }
      return newSet;
    });
  };

  // Filter and sort books
  const filteredBooks = useMemo(() => {
    let results = DEMO_BOOKS.filter(book => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.subject.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // College filter
      if (filters.college && book.college !== filters.college) return false;

      // Department filter
      if (filters.department && book.department !== filters.department) return false;

      // Semester filter
      if (filters.semester && book.semester !== parseInt(filters.semester)) return false;

      // Condition filter
      if (filters.condition.size > 0 && !filters.condition.has(book.condition)) return false;

      // Price range filter
      if (filters.priceMin && book.selling_price < parseInt(filters.priceMin)) return false;
      if (filters.priceMax && book.selling_price > parseInt(filters.priceMax)) return false;

      // Listing type filter
      if (filters.listingType.size > 0 && !filters.listingType.has(book.listing_type)) return false;

      return true;
    });

    // Sort
    if (sortBy === 'lowest_price') {
      results.sort((a, b) => a.selling_price - b.selling_price);
    } else if (sortBy === 'highest_rating') {
      results.sort((a, b) => (b.seller_trust === 'platinum' ? 4 : b.seller_trust === 'gold' ? 3 : b.seller_trust === 'silver' ? 2 : 1) -
                             (a.seller_trust === 'platinum' ? 4 : a.seller_trust === 'gold' ? 3 : a.seller_trust === 'silver' ? 2 : 1));
    } else if (sortBy === 'most_popular') {
      // Mock: sort by a combination of metrics
      results.sort((a, b) => b.id.localeCompare(a.id));
    }
    // 'newest' keeps original order

    return results;
  }, [searchQuery, filters, sortBy]);

  const displayedBooks = filteredBooks.slice(0, itemsLoaded);
  const hasMore = itemsLoaded < filteredBooks.length;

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

  const getTrustColor = (trust: string) => {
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
            {condition.replace('_', ' ')}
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
          className="input-field"
        >
          <option value="">All Colleges</option>
          {COLLEGES_LIST.map(college => (
            <option key={college} value={college}>{college}</option>
          ))}
        </select>
      </div>

      {/* Department */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Department
        </label>
        <select
          value={filters.department}
          onChange={(e) => handleFilterChange('department', e.target.value)}
          className="input-field"
        >
          <option value="">All Departments</option>
          {DEPARTMENTS_LIST.map(dept => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

      {/* Semester */}
      <div>
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Semester
        </label>
        <select
          value={filters.semester}
          onChange={(e) => handleFilterChange('semester', e.target.value)}
          className="input-field"
        >
          <option value="">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
            <option key={sem} value={sem}>{sem}</option>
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
            className="input-field text-sm"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.priceMax}
            onChange={(e) => handleFilterChange('priceMax', e.target.value)}
            className="input-field text-sm"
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
            {filteredBooks.length} book{filteredBooks.length !== 1 ? 's' : ''} available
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
              className="input-field pl-12 py-4 text-lg"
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

            {/* Empty State */}
            {filteredBooks.length === 0 ? (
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
                        <div className="relative h-48 overflow-hidden bg-gray-200 dark:bg-gray-700">
                          <img
                            src={book.cover_url}
                            alt={book.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {/* Save Button */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              toggleSaveBook(book.id);
                            }}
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
                            <span className={`badge text-xs ${getConditionBadgeColor(book.condition)}`}>
                              {book.condition.replace('_', ' ')}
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
                                  Rs {book.original_price}
                                </span>
                                <span className="text-lg font-bold text-success-600 dark:text-success-400">
                                  Rs {book.selling_price}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Seller */}
                          <div className="mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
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

                          {/* College */}
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                            {book.college}
                          </p>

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
                      onClick={() => setItemsLoaded(prev => prev + 8)}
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
