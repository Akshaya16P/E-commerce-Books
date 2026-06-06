import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield, BookPlus, Users, Handshake, Star,
  ChevronDown, ChevronUp, ArrowRight, BookOpen,
  Search, TrendingUp, Award, Package
} from 'lucide-react';
import { fetchBooks, getConditionLabel, formatPrice } from '../lib/hooks';
import type { Book } from '../lib/types';
import { DEMO_BOOKS } from '../lib/data';

const LandingPage = () => {
  const navigate = useNavigate();
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const { books } = await fetchBooks({ limit: 6 });
        const finalBooks = books.length === 0
          ? DEMO_BOOKS.slice(0, 6).map(db => ({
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
            } as unknown as Book))
          : books;
        setFeaturedBooks(finalBooks);
      } catch {
        setFeaturedBooks([]);
      } finally {
        setBooksLoading(false);
      }
    };
    loadFeatured();
  }, []);

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const faqItems = [
    { id: 'faq-1', question: 'How does BookBridge work?', answer: 'BookBridge connects students within the same college to buy, sell, exchange, and donate textbooks. Create your account, verify your student status, list your books, and connect with other students looking for the same textbooks.' },
    { id: 'faq-2', question: 'Is it safe to buy from other students?', answer: 'Yes! Our trust score system ensures safety. Every seller has a verified trust badge based on ratings from previous transactions. Both buyer and seller are protected.' },
    { id: 'faq-3', question: 'How is the trust score calculated?', answer: 'Trust scores are calculated based on successful transactions, user ratings, verified reviews, and response time. Bronze, Silver, Gold, and Platinum tiers show the level of reliability of each seller.' },
    { id: 'faq-4', question: 'Can I exchange books instead of buying?', answer: 'Absolutely! BookBridge supports book exchanges. List your books for exchange, connect with students who have books you need, and trade without spending money.' },
    { id: 'faq-5', question: 'What are Semester Packs?', answer: 'Semester Packs are bundles of textbooks typically needed for a specific semester in your department. Sellers can create packs to sell multiple books together at a discounted bundle price.' },
    { id: 'faq-6', question: 'Is BookBridge completely free?', answer: 'BookBridge is completely free for students! There are no listing fees, no transaction fees, and no hidden charges.' },
  ];

  const steps = [
    { icon: Shield, title: 'Verify Student Account', desc: 'Sign up with your college email and get verified instantly', step: 1 },
    { icon: BookPlus, title: 'List Your Books', desc: 'Add textbooks you want to sell, exchange, or donate', step: 2 },
    { icon: Users, title: 'Connect With Students', desc: 'Find buyers and sellers from your college campus', step: 3 },
    { icon: Handshake, title: 'Complete Exchange', desc: 'Meet on campus and complete the transaction safely', step: 4 },
  ];

  const conditionBadge = (condition: string) => {
    switch (condition) {
      case 'new': case 'like_new': return 'bg-success-100 text-success-700 dark:bg-success-900/40 dark:text-success-400';
      case 'good': return 'bg-accent-100 text-accent-700 dark:bg-accent-900/40 dark:text-accent-400';
      case 'fair': return 'bg-warning-100 text-warning-700 dark:bg-warning-900/40 dark:text-warning-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const trustStars = (level: string) => {
    switch (level) {
      case 'platinum': return 5;
      case 'gold': return 4;
      case 'silver': return 3;
      case 'bronze': return 2;
      default: return 1;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-20 sm:pt-32 sm:pb-28">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600/5 via-accent-600/5 to-transparent" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-accent-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full text-sm font-medium text-primary-700 dark:text-primary-300 mb-6">
              <BookOpen className="w-4 h-4" />
              Trusted by 25,000+ students across India
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Sell Your Textbooks.<br />
              <span className="text-primary-600 dark:text-primary-400">Help Juniors.</span> Save Thousands.
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-3xl mx-auto">
              The easiest way for students to buy, sell, exchange and donate textbooks inside their college. Join thousands already saving money on textbooks every semester.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button onClick={() => navigate('/register')} className="btn-primary px-8 py-4 text-lg">
                Get Started Free <ArrowRight className="w-5 h-5 inline ml-1" />
              </button>
              <button onClick={() => navigate('/marketplace')} className="btn-secondary px-8 py-4 text-lg">
                Browse Books
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Bar */}
      <section className="relative -mt-6 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 z-10 mb-20">
        <div className="glass-card p-8 sm:p-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: '50,000+', label: 'Books Reused', color: 'text-primary-600 dark:text-primary-400' },
              { value: '25,000+', label: 'Students Helped', color: 'text-accent-600 dark:text-accent-400' },
              { value: '2Cr+', label: 'Money Saved', color: 'text-success-600 dark:text-success-400' },
              { value: '12,000+', label: 'Successful Exchanges', color: 'text-primary-600 dark:text-primary-400' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className={`text-3xl sm:text-4xl font-bold ${stat.color} mb-2`}>{stat.value}</div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 sm:py-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">How It Works</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Get started in four simple steps and start saving on textbooks today.</p>
        </div>
        <div className="grid md:grid-cols-4 gap-8">
          {steps.map((item, index) => (
            <div key={index} className="relative animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="glass-card p-8 text-center h-full hover:shadow-soft-lg transition-shadow">
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-glow-primary">
                  {item.step}
                </div>
                <div className="mt-4 mb-4">
                  <item.icon className="w-10 h-10 text-primary-500 dark:text-primary-400 mx-auto" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Books */}
      <section className="py-20 sm:py-28 bg-white dark:bg-gray-900/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">Featured Books</h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">Handpicked textbooks from verified sellers</p>
            </div>
            <button onClick={() => navigate('/marketplace')} className="hidden sm:flex items-center gap-2 btn-secondary">
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {booksLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="glass-card overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-200 dark:bg-gray-800" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredBooks.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredBooks.map((book) => (
                <Link key={book.id} to={`/book/${book.id}`} className="group">
                  <div className="glass-card-hover overflow-hidden h-full flex flex-col">
                    <div className="h-48 overflow-hidden bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-950 dark:to-accent-950 relative">
                      {book.images && book.images.length > 0 ? (
                        <img src={book.images[0].image_url} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-5xl font-bold text-primary-300/50 dark:text-primary-600/30">{book.title.charAt(0)}</span>
                        </div>
                      )}
                      {book.listing_type === 'donate' && (
                        <span className="absolute top-3 left-3 badge-success text-xs font-semibold">Free</span>
                      )}
                      {book.listing_type === 'exchange' && (
                        <span className="absolute top-3 left-3 bg-accent-500 text-white text-xs font-semibold px-2 py-1 rounded-md">Exchange</span>
                      )}
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2 mb-1">
                        {book.title}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1 mb-3">{book.author}</p>
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className={`text-xs px-2 py-1 rounded-md font-medium ${conditionBadge(book.condition)}`}>
                          {getConditionLabel(book.condition)}
                        </span>
                        {book.subject && (
                          <span className="text-xs px-2 py-1 rounded-md bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-medium">
                            {book.subject}
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-2 mb-4 mt-auto">
                        {book.listing_type === 'donate' ? (
                          <span className="text-xl font-bold text-success-600 dark:text-success-400">Free</span>
                        ) : (
                          <>
                            <span className="text-xl font-bold text-gray-900 dark:text-white">{formatPrice(book.selling_price)}</span>
                            <span className="text-sm text-gray-400 line-through">{formatPrice(book.original_price)}</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center">
                            <span className="text-[10px] font-bold text-white">{(book.seller?.full_name || 'U').charAt(0)}</span>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{book.seller?.full_name || 'Seller'}</span>
                        </div>
                        {book.seller && (
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: trustStars(book.seller.trust_level) }).map((_, i) => (
                              <Star key={i} className="w-3 h-3 text-warning-500" fill="currentColor" />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No books listed yet. Be the first to list!</p>
            </div>
          )}

          <div className="mt-8 flex sm:hidden">
            <button onClick={() => navigate('/marketplace')} className="w-full btn-primary flex items-center justify-center gap-2">
              View All Books <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Why Students Love BookBridge</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Built by students, for students.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: TrendingUp, title: 'Save Up to 60%', desc: 'Buy used textbooks at a fraction of the original price. Semester packs offer even bigger savings.', color: 'text-success-600 dark:text-success-400', bg: 'bg-success-100 dark:bg-success-900/30' },
            { icon: Shield, title: 'Trust & Safety', desc: 'Every seller is verified with trust scores based on real transactions. Buy with confidence.', color: 'text-primary-600 dark:text-primary-400', bg: 'bg-primary-100 dark:bg-primary-900/30' },
            { icon: Award, title: 'Zero Fees', desc: 'No listing fees, no transaction fees, no hidden charges. Completely free for all students.', color: 'text-accent-600 dark:text-accent-400', bg: 'bg-accent-100 dark:bg-accent-900/30' },
          ].map((feature, i) => (
            <div key={i} className="glass-card p-8 text-center hover:shadow-soft-lg transition-shadow animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className={`w-14 h-14 mx-auto mb-4 ${feature.bg} rounded-xl flex items-center justify-center`}>
                <feature.icon className={`w-7 h-7 ${feature.color}`} />
              </div>
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Semester Packs Preview */}
      <section className="py-20 sm:py-28 bg-white dark:bg-gray-900/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Semester Packs</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Buy all semester books at once and save up to 60% on your textbook costs.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <Link to="/semester-packs" className="group">
              <div className="glass-card-hover p-8 border-l-4 border-l-primary-500 relative">
                <div className="absolute -top-3 -right-3 bg-success-500 text-white font-bold px-3 py-1 rounded-full text-sm shadow-lg">Save 54%</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">CSE Semester 4 Pack</h3>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-xs px-3 py-1 rounded-md bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 font-medium">Computer Science</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Semester 4</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {['Operating Systems - Silberschatz', 'DBMS - Silberschatz', 'DAA - Cormen', 'Computer Networks - Kurose'].map((b, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="text-primary-500 mt-1 flex-shrink-0">&#8226;</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-400 mb-2">Original Value: <span className="line-through font-medium">3,900</span></p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-success-600 dark:text-success-400">1,800</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">for all 4 books</span>
                  </div>
                </div>
              </div>
            </Link>
            <Link to="/semester-packs" className="group">
              <div className="glass-card-hover p-8 border-l-4 border-l-accent-500 relative">
                <div className="absolute -top-3 -right-3 bg-success-500 text-white font-bold px-3 py-1 rounded-full text-sm shadow-lg">Save 59%</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">CSE Semester 3 Pack</h3>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-xs px-3 py-1 rounded-md bg-accent-50 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300 font-medium">Computer Science</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Semester 3</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {['COA - Patterson', 'Java - Schildt', 'Discrete Math - Rosen', 'DSA - Weiss'].map((b, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="text-accent-500 mt-1 flex-shrink-0">&#8226;</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-400 mb-2">Original Value: <span className="line-through font-medium">2,900</span></p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-success-600 dark:text-success-400">1,200</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">for all 4 books</span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 sm:py-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Frequently Asked Questions</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">Everything you need to know about BookBridge</p>
        </div>
        <div className="space-y-4">
          {faqItems.map((item) => (
            <div key={item.id} className="glass-card overflow-hidden">
              <button onClick={() => toggleFAQ(item.id)} className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <span className="font-semibold text-gray-900 dark:text-white text-left">{item.question}</span>
                {expandedFAQ === item.id ? <ChevronUp className="w-5 h-5 text-primary-500 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />}
              </button>
              {expandedFAQ === item.id && (
                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 animate-fade-in-down">
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 to-accent-600 p-12 text-center">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 gradient-mesh dark:gradient-mesh-dark" />
          </div>
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to save thousands on textbooks?</h2>
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">Join BookBridge today and connect with students from your college.</p>
            <button onClick={() => navigate('/register')} className="px-8 py-4 bg-white text-primary-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors inline-flex items-center gap-2 shadow-lg">
              Get Started Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <p>&copy; 2026 BookBridge. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Privacy</Link>
            <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Terms</Link>
            <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
