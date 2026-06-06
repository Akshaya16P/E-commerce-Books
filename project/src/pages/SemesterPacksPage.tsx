import { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Package,
  Percent,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Loader,
} from 'lucide-react';
import { DEPARTMENTS_LIST, DEMO_SEMESTER_PACKS } from '../lib/data';
import { fetchSemesterPacks, createConversation, formatPrice, getTrustColor, getTrustBg } from '../lib/hooks';
import { useAuth } from '../contexts/AuthContext';
import type { SemesterPack } from '../lib/types';

interface Filters {
  department: string;
  semester: string;
}

export default function SemesterPacksPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filters, setFilters] = useState<Filters>({
    department: '',
    semester: '',
  });

  const [packs, setPacks] = useState<SemesterPack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactingPackId, setContactingPackId] = useState<string | null>(null);

  useEffect(() => {
    const loadPacks = async () => {
      try {
        setLoading(true);
        const fetched = await fetchSemesterPacks();
        
        const finalPacks = fetched.length === 0
          ? DEMO_SEMESTER_PACKS.map(sp => ({
              id: sp.id,
              seller_id: 'demo_seller_' + sp.id,
              college_id: 'demo_college',
              department_id: 'demo_dept',
              title: sp.title,
              semester: sp.semester,
              total_original_price: sp.total_original,
              bundle_price: sp.bundle_price,
              description: `All textbooks required for semester ${sp.semester}.`,
              is_available: true,
              views: 45,
              saves: 8,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              deleted_at: null,
              seller: {
                id: 'demo_seller_' + sp.id,
                username: sp.seller_name.toLowerCase().replace(/\s+/g, ''),
                full_name: sp.seller_name,
                avatar_url: '',
                trust_level: sp.seller_trust as any,
              },
              college: {
                id: 'demo_college',
                name: sp.college,
              },
              pack_books: sp.books.map((b, idx) => ({
                id: `${sp.id}_book_${idx}`,
                semester_pack_id: sp.id,
                title: b.title,
                author: b.author,
                original_price: b.original_price,
              })),
            } as unknown as SemesterPack))
          : fetched;

        setPacks(finalPacks);
        setError(null);
      } catch (err) {
        console.error('Error fetching semester packs:', err);
        setError('Failed to load semester packs');
      } finally {
        setLoading(false);
      }
    };

    loadPacks();
  }, []);

  const handleFilterChange = (key: keyof Filters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      department: '',
      semester: '',
    });
  };

  const handleGetThisPack = async (pack: SemesterPack) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (pack.seller_id === user.id) {
      navigate(`/pack/${pack.id}`);
      return;
    }

    setContactingPackId(pack.id);
    try {
      const conversation = await createConversation([user.id, pack.seller_id], undefined);
      navigate(`/messages/${conversation.id}`);
    } catch (err) {
      console.error('Error creating conversation:', err);
      navigate('/messages');
    } finally {
      setContactingPackId(null);
    }
  };

  const filteredPacks = useMemo(() => {
    return packs.filter(pack => {
      if (filters.department && pack.department?.name !== filters.department) return false;
      if (filters.semester && pack.semester !== parseInt(filters.semester)) return false;
      return true;
    });
  }, [filters, packs]);

  const getTrustBadgeText = (trust: string) => {
    switch (trust) {
      case 'platinum':
        return '★★★★★ Platinum';
      case 'gold':
        return '★★★★ Gold';
      case 'silver':
        return '★★★ Silver';
      case 'bronze':
        return '★★ Bronze';
      default:
        return 'Trusted';
    }
  };

  const calculateSavings = (pack: SemesterPack) => {
    if (pack.total_original_price <= 0) return 0;
    return Math.round(
      ((pack.total_original_price - pack.bundle_price) / pack.total_original_price) * 100
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      {/* Header Section */}
      <section className="relative overflow-hidden py-12 sm:py-16 bg-gradient-to-r from-primary-600 to-accent-600 dark:from-primary-800 dark:to-accent-800">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 gradient-mesh dark:gradient-mesh-dark" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Semester Packs
          </h1>
          <p className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto">
            Get all your semester textbooks at once. Save up to 60%.
          </p>
        </div>
      </section>

      {/* Filter Row */}
      <div className="sticky top-16 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {/* Department Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Department
                </label>
                <select
                  value={filters.department}
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                  className="input-field text-sm w-full sm:w-auto"
                >
                  <option value="">All Departments</option>
                  {DEPARTMENTS_LIST.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Semester Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Semester
                </label>
                <select
                  value={filters.semester}
                  onChange={(e) => handleFilterChange('semester', e.target.value)}
                  className="input-field text-sm w-full sm:w-auto"
                >
                  <option value="">All Semesters</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                    <option key={sem} value={sem}>Semester {sem}</option>
                  ))}
                </select>
              </div>

              {/* Clear Button */}
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors self-end sm:self-start mt-2 sm:mt-auto"
              >
                Clear
              </button>
            </div>

            <div className="text-sm text-gray-600 dark:text-gray-400">
              {loading ? 'Loading...' : `${filteredPacks.length} pack${filteredPacks.length !== 1 ? 's' : ''} available`}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center">
              <Loader className="w-8 h-8 text-primary-500 animate-spin" />
            </div>
            <p className="text-gray-600 dark:text-gray-400 mt-4">Loading semester packs...</p>
          </div>
        ) : filteredPacks.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              No packs found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Try adjusting your filters to find semester packs
            </p>
            <button
              onClick={clearFilters}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Pack Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 animate-stagger">
              {filteredPacks.map((pack, index) => {
                const savings = calculateSavings(pack);
                const sellerName = pack.seller?.full_name || 'Anonymous Seller';
                const trustLevel = pack.seller?.trust_level || 'bronze';
                const collegeName = pack.college?.name || 'Unknown College';

                return (
                  <div
                    key={pack.id}
                    className="glass-card-hover relative overflow-hidden flex flex-col h-full animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {/* Left Accent Border */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-500 to-accent-500" />

                    <div className="p-6 flex flex-col h-full">
                      {/* Pack Title */}
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 pl-2">
                        {pack.title}
                      </h3>

                      {/* Seller Info */}
                      <div className={`mb-4 pb-4 border-b border-gray-200 dark:border-gray-700 pl-2 ${getTrustBg(trustLevel)} rounded-lg p-3 -mx-2 px-4`}>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                          {sellerName}
                        </p>
                        <p className={`text-xs font-semibold ${getTrustColor(trustLevel)} capitalize mb-2`}>
                          {getTrustBadgeText(trustLevel)}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {collegeName}
                        </p>
                      </div>

                      {/* Books List */}
                      <div className="mb-6 flex-1 pl-2">
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">
                          {pack.pack_books?.length || 0} Books Included
                        </p>
                        <div className="space-y-2">
                          {pack.pack_books?.map((book, idx) => (
                            <div key={idx} className="flex gap-2 items-start">
                              <CheckCircle2 className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                  {book.title}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                  by {book.author}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
                                  {formatPrice(book.original_price)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Pricing Section */}
                      <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700 pl-2">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400 line-through">
                            {formatPrice(pack.total_original_price)}
                          </span>
                          <span className="badge-success text-xs font-semibold">
                            Save {savings}%
                          </span>
                        </div>
                        <div className="text-3xl font-bold text-success-600 dark:text-success-400">
                          {formatPrice(pack.bundle_price)}
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          You save {formatPrice(pack.total_original_price - pack.bundle_price)}
                        </p>
                      </div>

                      {/* Availability Indicator */}
                      <div className="mb-4 pl-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-success-500" />
                          <span className="text-sm font-medium text-success-600 dark:text-success-400">
                            {pack.is_available ? 'Available' : 'Not Available'}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleGetThisPack(pack)}
                          disabled={contactingPackId === pack.id || !pack.is_available}
                          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {contactingPackId === pack.id ? (
                            <>
                              <Loader className="w-4 h-4 animate-spin" />
                              Contacting...
                            </>
                          ) : (
                            'Get This Pack'
                          )}
                        </button>
                        <Link
                          to="/semester-packs"
                          className="flex-1 btn-outline flex items-center justify-center gap-1"
                        >
                          View Details
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* How Semester Packs Work Section */}
            <section className="py-16 px-6 sm:px-8 glass-card rounded-2xl mb-12">
              <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-gray-100 mb-12">
                How Semester Packs Work
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Step 1 */}
                <div className="text-center animate-fade-in-up">
                  <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center">
                    <Package className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Senior Creates Pack
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Seniors bundle textbooks they've completed into semester-wise packages
                  </p>
                </div>

                {/* Step 2 */}
                <div className="text-center animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                  <div className="w-16 h-16 mx-auto mb-4 bg-accent-100 dark:bg-accent-900/50 rounded-full flex items-center justify-center">
                    <Percent className="w-8 h-8 text-accent-600 dark:text-accent-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    You Save Big
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Save up to 60% compared to buying individual books at retail prices
                  </p>
                </div>

                {/* Step 3 */}
                <div className="text-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                  <div className="w-16 h-16 mx-auto mb-4 bg-success-100 dark:bg-success-900/50 rounded-full flex items-center justify-center">
                    <BookOpen className="w-8 h-8 text-success-600 dark:text-success-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Get All Books
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Receive all your semester textbooks in one convenient transaction
                  </p>
                </div>
              </div>
            </section>

            {/* Create Your Own Pack CTA */}
            <section className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 to-accent-600/10 dark:from-primary-900/20 dark:to-accent-900/20 rounded-2xl" />

              <div className="relative glass-card rounded-2xl p-8 sm:p-12 text-center animate-fade-in-up">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                  Have textbooks to sell?
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                  Create a Semester Pack and help fellow students while earning money. Sellers with semester packs get significantly more visibility and faster sales.
                </p>
                <Link
                  to="/sell"
                  className="btn-primary inline-flex items-center gap-2"
                >
                  Create Semester Pack
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
