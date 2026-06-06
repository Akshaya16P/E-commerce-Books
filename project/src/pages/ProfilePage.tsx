import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchProfile, fetchUserBooks, fetchReviews, updateProfile,
  getTrustBg, formatPrice, formatRelativeTime
} from '../lib/hooks';
import { useToast } from '../lib/toast';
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
  AlertCircle,
  Loader2,
  Save,
  X,
} from 'lucide-react';
import type { Profile, Book, Review } from '../lib/types';

type Tab = 'books' | 'reviews' | 'about';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>('books');
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [reviews, setReviews] = useState<(Review & { reviewer?: any })[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({
    full_name: '',
    bio: '',
  });

  // Load profile and associated data
  useEffect(() => {
    if (username || user?.id) {
      loadProfile();
    }
  }, [username, user?.id]);

  const loadProfile = async () => {
    const key = username || user?.id;
    if (!key) return;
    try {
      setLoading(true);
      const profileData = await fetchProfile(key);

      if (profileData) {
        setProfile(profileData);
        setEditData({ full_name: profileData.full_name, bio: profileData.bio });

        // Load books and reviews for this profile
        const booksData = await fetchUserBooks(profileData.id);
        const finalBooks = booksData.length === 0
          ? DEMO_BOOKS.slice(0, 3).map((db, idx) => ({
              id: `demo_user_book_${idx}`,
              seller_id: profileData.id,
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
              views: 24,
              saves: 3,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              deleted_at: null,
              seller: profileData,
              college: profileData.college,
              images: [
                {
                  id: `demo_user_book_img_${idx}`,
                  book_id: `demo_user_book_${idx}`,
                  image_url: db.cover_url,
                  is_cover: true,
                  display_order: 0,
                }
              ]
            } as unknown as Book))
          : booksData;
        setBooks(finalBooks);

        const reviewsData = await fetchReviews(profileData.id);
        const finalReviews = reviewsData.length === 0
          ? [
              {
                id: 'demo_rev_1',
                reviewer_id: 'demo_reviewer_1',
                reviewee_id: profileData.id,
                transaction_id: null,
                rating: 5,
                comment: 'Very polite and helpful student. The books were in excellent condition!',
                created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(), // 3 days ago
                reviewer: {
                  full_name: 'Anuj Gupta',
                  avatar_url: '',
                } as any
              }
            ]
          : reviewsData;
        setReviews(finalReviews);
      } else {
        setProfile(null);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profile || !user) return;

    try {
      setSaving(true);
      const updated = await updateProfile(profile.id, {
        full_name: editData.full_name,
        bio: editData.bio,
      });
      setProfile(updated);
      setIsEditing(false);
      addToast('success', 'Profile updated successfully');
    } catch (err) {
      console.error('Error updating profile:', err);
      addToast('error', 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const isOwnProfile = user?.id === profile?.id;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-2" />
          <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Profile Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400">We couldn't find the profile you're looking for.</p>
        </div>
      </div>
    );
  }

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
            {isOwnProfile && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 text-sm font-medium text-gray-900 dark:text-gray-100 hover:scale-105"
              >
                <Edit className="w-4 h-4" />
                Edit Profile
              </button>
            )}

            {/* Message Button - Top Right */}
            {!isOwnProfile && (
              <button
                onClick={() => navigate(`/messages?user_id=${profile.id}`)}
                className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 text-sm font-medium text-gray-900 dark:text-gray-100 hover:scale-105"
              >
                <MessageCircle className="w-4 h-4 text-primary-600" />
                Message
              </button>
            )}
          </div>

          {/* Profile Content */}
          <div className="relative px-4 sm:px-6 lg:px-8 pb-8">
            {/* Avatar overlapping cover */}
            <div className="-mt-12 mb-4 flex items-end gap-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-lg overflow-hidden">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      className="w-full h-full object-cover"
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

            {/* Editing Mode */}
            {isEditing && isOwnProfile ? (
              <div className="mb-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editData.full_name}
                    onChange={(e) => setEditData(prev => ({ ...prev, full_name: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Bio
                  </label>
                  <textarea
                    value={editData.bio}
                    onChange={(e) => setEditData(prev => ({ ...prev, bio: e.target.value }))}
                    rows={4}
                    className="input-field resize-none"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditData({ full_name: profile.full_name, bio: profile.bio });
                    }}
                    className="flex-1 btn-secondary flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Profile Info */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {profile.full_name}
                    </h1>
                  </div>

                  {/* College, Department, Year */}
                  <div className="flex flex-col sm:flex-row sm:gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {profile.college && (
                      <div className="flex items-center gap-1">
                        <GraduationCap className="w-4 h-4" />
                        <span>{profile.college.name}</span>
                      </div>
                    )}
                    {profile.department && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{profile.department.name}</span>
                      </div>
                    )}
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
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm capitalize ${getTrustBg(profile.trust_level)}`}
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
              </>
            )}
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
                {books.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-600 dark:text-gray-400">No books listed yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {books.slice(0, 8).map(book => (
                      <div
                        key={book.id}
                        className="group"
                      >
                        <div className="glass-card-hover overflow-hidden h-full flex flex-col">
                          {/* Book Image */}
                          <div className="relative h-40 overflow-hidden bg-gray-200 dark:bg-gray-700">
                            <img
                              src={book.images?.[0]?.image_url || 'https://images.pexels.com/photos/1779487/pexels-photo-1779487.jpeg?auto=compress&cs=tinysrgb&w=400'}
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
                                {book.condition}
                              </span>
                            </div>

                            {/* Price */}
                            <div className="mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                              <span className="text-sm font-bold text-success-600 dark:text-success-400">
                                {formatPrice(book.selling_price)}
                              </span>
                            </div>

                            {/* Listing Type */}
                            <p className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                              {book.listing_type}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="p-6 space-y-4 animate-fade-in">
                {reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <Star className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-600 dark:text-gray-400">No reviews yet</p>
                  </div>
                ) : (
                  reviews.map(review => (
                    <div
                      key={review.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                    >
                      {/* Reviewer Header */}
                      <div className="flex items-center gap-3 mb-3">
                        {review.reviewer?.avatar_url ? (
                          <img
                            src={review.reviewer.avatar_url}
                            alt={review.reviewer.full_name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xs font-bold">
                            {review.reviewer?.full_name?.charAt(0) || '?'}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {review.reviewer?.full_name || 'Anonymous'}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {formatRelativeTime(review.created_at)}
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
                      <p className="text-gray-700 dark:text-gray-300 text-sm">
                        {review.comment}
                      </p>
                    </div>
                  ))
                )}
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
                        {new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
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
                        {profile.college?.name || 'Not specified'}
                      </p>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {profile.department?.name || 'Not specified'}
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

                  {/* Money Earned */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-warning-100 dark:bg-warning-900/30 flex items-center justify-center flex-shrink-0">
                      <DollarSign className="w-6 h-6 text-warning-600 dark:text-warning-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        Money Earned
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {formatPrice(profile.money_earned)}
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
