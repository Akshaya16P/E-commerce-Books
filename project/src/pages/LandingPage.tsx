import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import {
  Shield,
  BookPlus,
  Users,
  Handshake,
  Star,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from 'lucide-react';
import { DEMO_BOOKS, DEMO_SEMESTER_PACKS, DEMO_TESTIMONIALS } from '../lib/data';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const faqItems = [
    {
      id: 'faq-1',
      question: 'How does BookBridge work?',
      answer:
        'BookBridge connects students within the same college to buy, sell, exchange, and donate textbooks. Create your account, verify your student status, list your books, and connect with other students looking for the same textbooks.',
    },
    {
      id: 'faq-2',
      question: 'Is it safe to buy from other students?',
      answer:
        'Yes! Our trust score system ensures safety. Every seller has a verified trust badge based on ratings from previous transactions. Payment is verified through our secure system, and both buyer and seller are protected.',
    },
    {
      id: 'faq-3',
      question: 'How is the trust score calculated?',
      answer:
        'Trust scores are calculated based on successful transactions, user ratings, verified reviews, and response time. Bronze, Silver, Gold, and Platinum tiers show the level of reliability of each seller.',
    },
    {
      id: 'faq-4',
      question: 'Can I exchange books instead of buying?',
      answer:
        'Absolutely! BookBridge supports book exchanges. List your books for exchange, connect with students who have books you need, and trade without spending money. Exchange is a great way to refresh your textbook collection.',
    },
    {
      id: 'faq-5',
      question: 'What are Semester Packs?',
      answer:
        'Semester Packs are bundles of textbooks typically needed for a specific semester in your department. Sellers can create packs to sell multiple books together, and you can buy the entire semester worth of books at a discounted bundle price.',
    },
    {
      id: 'faq-6',
      question: 'Is BookBridge completely free?',
      answer:
        'BookBridge is completely free for students! There are no listing fees, no transaction fees, and no hidden charges. We make it easy and affordable for you to access textbooks.',
    },
  ];

  const getTrustBadgeColor = (trust: string) => {
    switch (trust) {
      case 'platinum':
        return 'text-cyan-500 dark:text-cyan-400';
      case 'gold':
        return 'text-yellow-500 dark:text-yellow-400';
      case 'silver':
        return 'text-gray-400 dark:text-gray-300';
      case 'bronze':
        return 'text-amber-700 dark:text-amber-400';
      default:
        return 'text-gray-400';
    }
  };

  const conditionBadgeColor = (condition: string) => {
    switch (condition) {
      case 'new':
        return 'badge-success';
      case 'like_new':
        return 'badge-success';
      case 'good':
        return 'badge-primary';
      case 'fair':
        return 'badge-warning';
      default:
        return 'badge-accent';
    }
  };

  const conditionLabel = (condition: string) => {
    return condition === 'like_new' ? 'Like New' : condition.charAt(0).toUpperCase() + condition.slice(1);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 sm:pt-28 sm:pb-40 gradient-hero">
        {/* Gradient Mesh Overlay */}
        <div className="absolute inset-0 gradient-mesh dark:gradient-mesh-dark" />

        {/* Floating Book Elements */}
        <div className="absolute top-10 right-10 text-primary-400/20 animate-float">
          <svg
            className="w-32 h-32"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z" />
          </svg>
        </div>
        <div className="absolute bottom-20 left-5 text-accent-400/20 animate-float" style={{ animationDelay: '1s' }}>
          <svg
            className="w-40 h-40"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z" />
          </svg>
        </div>

        <div className="relative section-padding section-max z-10">
          <div className="text-center animate-fade-in-up">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 text-balance">
              Sell Your Textbooks. Help Juniors. Save Thousands.
            </h1>
            <p className="text-lg sm:text-xl text-gray-200 mb-10 max-w-3xl mx-auto text-balance">
              The easiest way for students to buy, sell, exchange and donate textbooks inside their college.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <button
                onClick={() => navigate('/register')}
                className="btn-primary"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/marketplace"
                className="btn-outline border-white text-white hover:bg-white/10"
              >
                Browse Books
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Bar */}
      <section className="relative -mt-16 section-padding section-max z-20">
        <div className="glass-card p-8 sm:p-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center animate-fade-in-up" style={{ animationDelay: '0ms' }}>
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                50,000+
              </div>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Books Reused</p>
            </div>
            <div className="text-center animate-fade-in-up" style={{ animationDelay: '80ms' }}>
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                25,000+
              </div>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Students Helped</p>
            </div>
            <div className="text-center animate-fade-in-up" style={{ animationDelay: '160ms' }}>
              <div className="text-3xl sm:text-4xl font-bold text-success-600 dark:text-success-400 mb-2">
                ₹2Cr+
              </div>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Money Saved</p>
            </div>
            <div className="text-center animate-fade-in-up" style={{ animationDelay: '240ms' }}>
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                12,000+
              </div>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Successful Exchanges</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 sm:py-28 section-padding">
        <div className="section-max">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Get started in four simple steps and start saving on textbooks today.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-20 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 via-primary-400 to-transparent" />

            {[
              { icon: Shield, title: 'Verify Student Account', step: 1 },
              { icon: BookPlus, title: 'List Your Books', step: 2 },
              { icon: Users, title: 'Connect With Students', step: 3 },
              { icon: Handshake, title: 'Complete Exchange', step: 4 },
            ].map((item, index) => (
              <div
                key={index}
                className="relative animate-fade-in-up glass-card p-8 text-center"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Step Circle */}
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold shadow-soft">
                  {item.step}
                </div>

                <div className="mt-6 mb-4">
                  <item.icon className="w-10 h-10 text-primary-600 dark:text-primary-400 mx-auto" />
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="py-20 sm:py-28 section-padding bg-gray-50 dark:bg-gray-900/50">
        <div className="section-max">
          <div className="flex items-center justify-between mb-16 animate-fade-in-up">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-2">Featured Books</h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Handpicked textbooks from verified sellers
              </p>
            </div>
            <Link
              to="/marketplace"
              className="btn-outline hidden sm:inline-flex"
            >
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-stagger">
            {DEMO_BOOKS.slice(0, 6).map((book, index) => (
              <Link
                key={book.id}
                to={`/book/${book.id}`}
                className="glass-card-hover rounded-2xl overflow-hidden group"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Book Image */}
                <div className="h-48 overflow-hidden bg-gray-200 dark:bg-gray-800">
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>

                {/* Content */}
                <div className="p-4 sm:p-6">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-base line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
                        {book.author}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <span className={`badge ${conditionBadgeColor(book.condition)}`}>
                      {conditionLabel(book.condition)}
                    </span>
                    {book.listing_type === 'exchange' && (
                      <span className="badge-primary">Exchange</span>
                    )}
                    {book.listing_type === 'donate' && (
                      <span className="badge-success">Free</span>
                    )}
                  </div>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-2xl font-bold text-success-600 dark:text-success-400">
                      ₹{book.selling_price}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                      ₹{book.original_price}
                    </span>
                  </div>

                  {/* Seller Info */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/20 dark:border-gray-700/30">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-primary" />
                      <span className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">
                        {book.seller_name}
                      </span>
                    </div>
                    <svg
                      className={`w-4 h-4 ${getTrustBadgeColor(book.seller_trust)}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                    </svg>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{book.college}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex sm:hidden">
            <Link to="/marketplace" className="btn-primary w-full justify-center">
              View All Books
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Semester Packs */}
      <section className="py-20 sm:py-28 section-padding">
        <div className="section-max">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Semester Packs</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Buy all semester books at once and save up to 60% on your textbook costs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 animate-stagger">
            {DEMO_SEMESTER_PACKS.map((pack, index) => (
              <Link
                key={pack.id}
                to={`/semester-packs/${pack.id}`}
                className="glass-card-hover p-6 sm:p-8 relative border-l-4 border-primary-500 group"
              >
                {/* Savings Badge */}
                <div className="absolute -top-3 -right-3 bg-success-500 text-white font-bold px-3 py-1 rounded-full text-sm shadow-soft">
                  Save {pack.savings_percent}%
                </div>

                <div className="mb-6">
                  <h3 className="text-2xl font-bold mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {pack.title}
                  </h3>
                  <div className="flex items-center gap-4">
                    <span className="badge-primary">{pack.department}</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Semester {pack.semester}</span>
                  </div>
                </div>

                {/* Books List */}
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Includes {pack.books.length} books:
                  </p>
                  <ul className="space-y-2">
                    {pack.books.map((book, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <span className="text-primary-500 mt-1">•</span>
                        <span>
                          {book.title} by {book.author}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pricing */}
                <div className="pt-4 border-t border-white/20 dark:border-gray-700/30">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Original Value:{' '}
                    <span className="line-through font-medium">₹{pack.total_original}</span>
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-success-600 dark:text-success-400">
                      ₹{pack.bundle_price}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      for all {pack.books.length} books
                    </span>
                  </div>
                </div>

                {/* Seller Info */}
                <div className="mt-4 pt-4 border-t border-white/20 dark:border-gray-700/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-primary" />
                    <span className="text-xs font-medium">{pack.seller_name}</span>
                  </div>
                  <svg
                    className={`w-4 h-4 ${getTrustBadgeColor(pack.seller_trust)}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link to="/semester-packs" className="btn-primary">
              Explore All Semester Packs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 sm:py-28 section-padding bg-gray-50 dark:bg-gray-900/50">
        <div className="section-max">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">What Students Love About BookBridge</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Join thousands of students saving money and helping each other access textbooks.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 animate-stagger">
            {DEMO_TESTIMONIALS.map((testimonial, index) => (
              <div
                key={index}
                className="glass-card p-6 sm:p-8"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-warning-400 text-warning-400" />
                  ))}
                  {Array.from({ length: 5 - testimonial.rating }).map((_, i) => (
                    <Star
                      key={`empty-${i}`}
                      className="w-5 h-5 text-gray-300 dark:text-gray-600"
                    />
                  ))}
                </div>

                {/* Testimonial Text */}
                <p className="text-gray-700 dark:text-gray-300 mb-6 italic">{testimonial.text}</p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-4 border-t border-white/20 dark:border-gray-700/30">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-sm">{testimonial.name}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {testimonial.year} • {testimonial.college}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 sm:py-28 section-padding">
        <div className="section-max max-w-3xl">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Everything you need to know about BookBridge
            </p>
          </div>

          <div className="space-y-3 animate-stagger">
            {faqItems.map((item, index) => (
              <div
                key={item.id}
                className="glass-card overflow-hidden"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <button
                  onClick={() => toggleFAQ(item.id)}
                  className="w-full px-6 py-4 sm:px-8 sm:py-5 flex items-center justify-between hover:bg-white/5 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <span className="text-left font-semibold text-lg text-gray-900 dark:text-gray-100">
                    {item.question}
                  </span>
                  {expandedFAQ === item.id ? (
                    <ChevronUp className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>

                {expandedFAQ === item.id && (
                  <div className="px-6 py-4 sm:px-8 sm:py-5 border-t border-white/20 dark:border-gray-700/30 bg-white/30 dark:bg-gray-800/20">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 sm:py-28 section-padding">
        <div className="section-max max-w-4xl text-center">
          <div className="gradient-hero rounded-3xl p-12 sm:p-16 text-white animate-fade-in-up">
            <div className="absolute inset-0 gradient-mesh dark:gradient-mesh-dark rounded-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to save thousands on textbooks?</h2>
              <p className="text-lg text-gray-100 mb-8 max-w-2xl mx-auto">
                Join BookBridge today and get access to thousands of affordable textbooks from verified student sellers.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/register')}
                  className="btn-primary"
                >
                  Get Started for Free
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/marketplace"
                  className="btn-outline border-white text-white hover:bg-white/10"
                >
                  Browse Now
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
