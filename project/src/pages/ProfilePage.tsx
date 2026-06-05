import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { DEMO_BOOKS } from '../lib/data';
import {
  Shield,
  Star,
  Award,
  Edit,
  MapPin,
  GraduationCap,
  BookOpen,
  DollarSign,
  TrendingUp,
  Check,
  MessageCircle,
} from 'lucide-react';

type Tab = 'books' | 'reviews' | 'about';

interface Review {
  id: string;
  reviewer_name: string;
  reviewer_avatar: string;
  rating: number;
  comment: string;
  date: string;
  transaction_reference: string;
}

// Mock review data
const MOCK_REVIEWS: Review[] = [
  {
    id: '1',
    reviewer_name: 'Priya Sharma',
    reviewer_avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100',
    rating: 5,
    comment: 'Excellent condition book! Seller was very responsive and quick with shipping. Highly recommend!',
    date: '2 weeks ago',
    transaction_reference: 'Database System Concepts',
  },
  {
    id: '2',
    reviewer_name: 'Arjun Mehta',
    reviewer_avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
    rating: 5,
    comment: 'Perfect exchange experience. Book was in great condition and arrived on time. 10/10!',
    date: '1 month ago',
    transaction_reference: 'Operating System Concepts',
  },
  {
    id: '3',
    reviewer_name: 'Sneha Patel',
    reviewer_avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100',
    rating: 4,
    comment: 'Good book quality and fair pricing. Seller packaging was great. Would buy again!',
    date: '2 months ago',
    transaction_reference: 'Java: The Complete Reference',
  },
  {
    id: '4',
    reviewer_name: 'Rahul Verma',
    reviewer_avatar: 'https://images.pexels.com/photos/1906437/pexels-photo-1906437.jpeg?auto=compress&cs=tinysrgb&w=100',
    rating: 5,
    comment: 'Amazing seller! The book was in like-new condition. Payment was processed quickly.',
    date: '3 months ago',
    transaction_reference: 'Introduction to Algorithms',
  },
];

// Mock profile data
const MOCK_PROFILE = {
  id: 'profile-1',
  username: 'arjun.mehta',
  full_name: 'Arjun Mehta',
  avatar_url: 'https://images.pexels.com/photos/1741230/pexels-photo-1741230.jpeg?auto=compress&cs=tinysrgb&w=100',
  college: 'NIT Trichy',
  department: 'Computer Science',
  year: 3,
  bio: 'Book enthusiast and avid reader. Love helping fellow students save money on textbooks. Open to exchanges and donations!',
  trust_score: 92,
  trust_level: 'platinum' as const,
  books_listed: 24,
  books_sold: 18,
  books_bought: 12,
  books_donated: 4,
  completed_exchanges: 8,
  response_rate: 98,
  is_verified: true,
  badges: ['Verified Student', 'Top Contributor', 'Campus Trusted'],
  member_since: 'January 2023',
  typical_response_time: '< 2 hours',
};

export default function ProfilePage() {
  const { profile: authProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('books');
  const [isEditing, setIsEditing] = useState(false);

  // Use auth profile if available, otherwise use mock profile
  const profile = authProfile || MOCK_PROFILE;

  const getTrustColor = (trust: string) => {
    switch (trust) {
      case 'bronze':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
      case 'silver':
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
      case 'gold':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
      case 'platinum':
        return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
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

  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating
            ? 'fill-yellow-400 text-yellow-400'
            : 'text-gray-300 dark:text-gray-600'
        }`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <div className="animate-fade-in">
        {/* Profile Header Section */}
        <div className="glass-card rounded-none md:rounded-2xl overflow-hidden md:mx-4 lg:mx-8 mb-6">
          {/* Cover Photo Area */}
          <div className="h-32 bg-gradient-to-r from-primary-600 to-accent-500 relative">
            {/* Edit Profile Button - Top Right */}
            {authProfile && (
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 text-sm font-medium text-gray-900 dark:text-gray-100 hover:scale-105"
              >
                <Edit className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile Content */}
          <div className="relative px-4 sm:px-6 lg:px-8 pb-8">
            {/* Avatar overlapping cover */}
            <div className="-mt-12 mb-4 flex items-end gap-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-lg">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-white">
                      {getInitial(profile.full_name)}
                    </span>
                  )}
                </div>
                {profile.is_verified && (
                  <div className="absolute bottom-0 right-0 bg-success-500 rounded-full p-1.5 shadow-lg border-2 border-white dark:border-gray-800">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {profile.full_name}
                </h1>
              </div>

              {/* College, Department, Year */}
              <div className="flex flex-col sm:flex-row sm:gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                <div className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  <span>{profile.college}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{profile.department}</span>
                </div>
                {profile.year && (
                  <span className="text-gray-600 dark:text-gray-400">
                    {profile.year}
                    {profile.year === 1 ? 'st' : profile.year === 2 ? 'nd' : profile.year === 3 ? 'rd' : 'th'} Year
                  </span>
                )}
              </div>

              {/* Bio */}
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl">
                {profile.bio}
              </p>

              {/* Trust Score Section */}
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 w-48">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Trust Score
                      </span>
                      <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
                        {profile.trust_score}%
                      </span>
                    </div>
                    <div className="w-48 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-300"
                        style={{ width: `${profile.trust_score}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Trust Level Badge */}
                <span
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm capitalize ${getTrustColor(
                    profile.trust_level
                  )}`}
                >
                  <span>{profile.trust_level}</span>
                </span>
              </div>

              {/* Badges Row */}
              <div className="flex flex-wrap gap-2 mb-6">
                {profile.badges && profile.badges.length > 0 ? (
                  profile.badges.map((badge, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1 px-3 py-1.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-xs font-medium"
                    >
                      {idx === 0 && <Shield className="w-3.5 h-3.5" />}
                      {idx === 1 && <Star className="w-3.5 h-3.5" />}
                      {idx === 2 && <Award className="w-3.5 h-3.5" />}
                      {badge}
                    </div>
                  ))
                ) : null}
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="text-center p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {profile.books_listed}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Books Listed
                  </div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {profile.books_sold}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Books Sold
                  </div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {profile.books_bought}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Books Bought
                  </div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {profile.books_donated}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Books Donated
                  </div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {profile.completed_exchanges}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Exchanges
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Tabs */}
        <div className="md:mx-4 lg:mx-8">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6 bg-white dark:bg-gray-800 rounded-t-2xl overflow-hidden">
            {(['books', 'reviews', 'about'] as Tab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                {tab === 'books' && 'Listed Books'}
                {tab === 'reviews' && 'Reviews'}
                {tab === 'about' && 'About'}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="glass-card rounded-b-2xl rounded-t-none overflow-hidden">
            {/* Listed Books Tab */}
            {activeTab === 'books' && (
              <div className="p-6 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {DEMO_BOOKS.slice(0, 4).map(book => (
                    <Link
                      key={book.id}
                      to={`/book/${book.id}`}
                      className="group"
                    >
                      <div className="glass-card-hover overflow-hidden h-full flex flex-col">
                        {/* Book Image */}
                        <div className="relative h-40 overflow-hidden bg-gray-200 dark:bg-gray-700">
                          <img
                            src={book.cover_url}
                            alt={book.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        {/* Book Details */}
                        <div className="flex flex-col flex-1 p-3">
                          <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                            {book.title}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-2">
                            {book.author}
                          </p>

                          {/* Badge */}
                          <div className="mb-2">
                            <span className="inline-block badge-primary text-xs">
                              {book.condition.replace('_', ' ')}
                            </span>
                          </div>

                          {/* Price */}
                          <div className="mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                            <span className="text-sm font-bold text-success-600 dark:text-success-400">
                              Rs {book.selling_price}
                            </span>
                          </div>

                          {/* Listing Type */}
                          <p className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                            {book.listing_type}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="mt-6 text-center">
                  <Link to="/marketplace" className="btn-primary">
                    View All Listings
                  </Link>
                </div>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="p-6 space-y-4 animate-fade-in">
                {MOCK_REVIEWS.map(review => (
                  <div
                    key={review.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                  >
                    {/* Reviewer Header */}
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        src={review.reviewer_avatar}
                        alt={review.reviewer_name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          {review.reviewer_name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {review.date}
                        </div>
                      </div>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex gap-0.5">
                        {renderStars(review.rating)}
                      </div>
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {review.rating}.0
                      </span>
                    </div>

                    {/* Comment */}
                    <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                      {review.comment}
                    </p>

                    {/* Transaction Reference */}
                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      For: <span className="font-medium">{review.transaction_reference}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* About Tab */}
            {activeTab === 'about' && (
              <div className="p-6 space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Member Since */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        Member Since
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {'member_since' in profile
                          ? profile.member_since
                          : 'January 2023'}
                      </p>
                    </div>
                  </div>

                  {/* College Info */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="w-6 h-6 text-accent-600 dark:text-accent-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        College
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {profile.college}
                      </p>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {profile.department}
                      </p>
                    </div>
                  </div>

                  {/* Response Rate */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-success-100 dark:bg-success-900/30 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-6 h-6 text-success-600 dark:text-success-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        Response Rate
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {profile.response_rate}%
                      </p>
                    </div>
                  </div>

                  {/* Typical Response Time */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-warning-100 dark:bg-warning-900/30 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-6 h-6 text-warning-600 dark:text-warning-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        Typical Response Time
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {'typical_response_time' in profile
                          ? profile.typical_response_time
                          : '< 2 hours'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Verification Status */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Verification Status
                  </h3>
                  <div className="flex items-center gap-3">
                    {profile.is_verified ? (
                      <>
                        <div className="w-12 h-12 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center">
                          <Check className="w-6 h-6 text-success-600 dark:text-success-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            Verified Student
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Email and college ID verified
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-warning-100 dark:bg-warning-900/30 flex items-center justify-center">
                          <Shield className="w-6 h-6 text-warning-600 dark:text-warning-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            Verification Pending
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Complete college verification
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
