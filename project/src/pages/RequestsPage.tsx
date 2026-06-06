import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X, MessageSquare, Eye, Plus, Check, Loader2
} from 'lucide-react';
import { fetchBookRequests, insertBookRequest } from '../lib/hooks';
import { DEPARTMENTS_LIST, DEMO_REQUESTS } from '../lib/data';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import type { BookRequest } from '../lib/types';

type FilterTab = 'all' | 'my-requests';

interface FormData {
  title: string;
  author: string;
  department: string;
  semester: string;
  budget_max: string;
  condition_preference: string;
  description: string;
}

const CONDITION_OPTIONS = ['any', 'new', 'like_new', 'good', 'fair'] as const;
const SEMESTER_OPTIONS = Array.from({ length: 8 }, (_, i) => i + 1);

const getConditionBadgeColor = (condition: string): string => {
  const normalized = condition?.toLowerCase() || '';
  switch (normalized) {
    case 'new':
      return 'badge-success';
    case 'like_new':
    case 'like new':
      return 'badge-accent';
    case 'good':
      return 'badge-primary';
    case 'fair':
      return 'badge-warning';
    case 'any':
      return 'badge-secondary';
    default:
      return 'badge-primary';
  }
};

export default function RequestsPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [showForm, setShowForm] = useState(false);
  const [requests, setRequests] = useState<BookRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    author: '',
    department: '',
    semester: '',
    budget_max: '',
    condition_preference: 'any',
    description: '',
  });

  // Fetch requests on mount
  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchBookRequests();
      
      const finalRequests = data.length === 0
        ? DEMO_REQUESTS.map(dr => ({
            id: dr.id,
            requester_id: 'demo_user_' + dr.id,
            college_id: 'demo_college',
            department_id: 'demo_dept',
            title: dr.title,
            author: dr.author,
            semester: dr.semester,
            budget_max: dr.budget_max,
            condition_preference: dr.condition_preference as any,
            description: `I urgently need this book for my upcoming semester exam.`,
            is_fulfilled: dr.is_fulfilled,
            responses_count: dr.responses_count,
            created_at: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
            updated_at: new Date().toISOString(),
            deleted_at: null,
            requester: {
              id: 'demo_user_' + dr.id,
              username: dr.requester_name.toLowerCase().replace(/\s+/g, ''),
              full_name: dr.requester_name,
              avatar_url: '',
            },
            college: {
              id: 'demo_college',
              name: dr.college,
            },
            department: {
              id: 'demo_dept',
              name: dr.department,
              code: dr.department.substring(0, 3).toUpperCase(),
              college_id: 'demo_college'
            },
          } as unknown as BookRequest))
        : data;

      setRequests(finalRequests);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setError('Failed to load book requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.author || !formData.department || !formData.semester || !formData.budget_max) {
      addToast('error', 'Please fill in all required fields');
      return;
    }

    if (!user || !profile) {
      addToast('error', 'You must be logged in to post a request');
      return;
    }

    try {
      setSubmitting(true);
      const newRequest = await insertBookRequest({
        requester_id: user.id,
        title: formData.title,
        author: formData.author,
        department_id: formData.department,
        semester: parseInt(formData.semester),
        budget_max: parseFloat(formData.budget_max),
        condition_preference: formData.condition_preference as any,
        description: formData.description,
        is_fulfilled: false,
        responses_count: 0,
      });

      addToast('success', 'Book request posted successfully!');
      setRequests(prev => [newRequest, ...prev]);
      setShowForm(false);
      setFormData({
        title: '',
        author: '',
        department: '',
        semester: '',
        budget_max: '',
        condition_preference: 'any',
        description: '',
      });
    } catch (err) {
      console.error('Error posting request:', err);
      addToast('error', 'Failed to post book request');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRequests = useMemo(() => {
    let results = requests;

    if (activeTab === 'my-requests' && profile) {
      results = results.filter(req => {
        if ('requester' in req && req.requester) {
          return (req.requester as any).id === user?.id;
        }
        return (req as any).requester_id === user?.id;
      });
    }

    return results;
  }, [activeTab, profile, requests, user]);

  const PostRequestForm = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-b from-white/10 to-transparent dark:from-gray-900/10 backdrop-blur-md p-6 border-b border-white/20 dark:border-gray-700/20 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Post a Book Request</h2>
          <button
            onClick={() => setShowForm(false)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              Book Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="e.g., Introduction to Algorithms"
              className="input-field"
            />
          </div>

          {/* Author */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              Author *
            </label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleFormChange}
              placeholder="e.g., Thomas H. Cormen"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Department *
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleFormChange}
                className="input-field"
              >
                <option value="">Select Department</option>
                {DEPARTMENTS_LIST.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Semester */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Semester *
              </label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleFormChange}
                className="input-field"
              >
                <option value="">Select Semester</option>
                {SEMESTER_OPTIONS.map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Budget Max */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Budget Max (₹) *
              </label>
              <input
                type="number"
                name="budget_max"
                value={formData.budget_max}
                onChange={handleFormChange}
                placeholder="e.g., 500"
                className="input-field"
              />
            </div>

            {/* Condition Preference */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Condition Preference
              </label>
              <select
                name="condition_preference"
                value={formData.condition_preference}
                onChange={handleFormChange}
                className="input-field"
              >
                {CONDITION_OPTIONS.map(cond => (
                  <option key={cond} value={cond}>{cond}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              Additional Details
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              placeholder="Tell other students more about what you're looking for..."
              rows={4}
              className="input-field resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 inline-block animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 mr-2 inline-block" />
                  Post Request
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              disabled={submitting}
              className="flex-1 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Book Requests
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Can't find a book? Post a request and let other students help you.
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Post Request
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'all'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            All Requests
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('my-requests')}
              className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'my-requests'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              My Requests
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
            <p className="text-sm text-amber-800 dark:text-amber-200">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-16">
            <div className="mb-4">
              <MessageSquare className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              No requests yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {activeTab === 'my-requests'
                ? "You haven't posted any requests yet. Post your first request to connect with other students."
                : 'Be the first to post a book request!'}
            </p>
            {activeTab === 'all' && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Post a Request
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Requests Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-stagger">
              {filteredRequests.map(request => (
                <div
                  key={request.id}
                  className="glass-card-hover h-full flex flex-col overflow-hidden group transition-all duration-300 hover:shadow-xl"
                >
                  {/* Content */}
                  <div className="flex flex-col flex-1 p-6">
                    {/* Status Badge */}
                    <div className="flex items-center justify-between mb-3">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                        request.is_fulfilled
                          ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                          : 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-300'
                      }`}>
                        {request.is_fulfilled ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Fulfilled
                          </>
                        ) : (
                          <>
                            <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
                            Open
                          </>
                        )}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {request.title}
                    </h3>

                    {/* Author */}
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      by {request.author}
                    </p>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="badge-accent text-xs">
                        {request.department?.name || 'All Departments'}
                      </span>
                      <span className="badge-primary text-xs">
                        Sem {request.semester}
                      </span>
                      <span className={`badge text-xs ${getConditionBadgeColor(request.condition_preference)}`}>
                        {request.condition_preference}
                      </span>
                    </div>

                    {/* Budget */}
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Budget</p>
                      <p className="text-xl font-bold text-accent-600 dark:text-accent-400">
                        Up to ₹{request.budget_max}
                      </p>
                    </div>

                    {/* Divider */}
                    <div className="my-4 border-t border-gray-200 dark:border-gray-700" />

                    {/* Requester Info */}
                    <div className="mb-4">
                      <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                        {request.requester?.full_name || 'Anonymous'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {request.college?.name || 'Not specified'}
                      </p>
                    </div>

                    {/* Responses Count */}
                    <div className="mb-6">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-medium">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {request.responses_count} {request.responses_count === 1 ? 'response' : 'responses'}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
                      <button
                        onClick={() => navigate('/messages')}
                        className="flex-1 btn-outline text-sm py-2 flex items-center justify-center gap-2"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Respond
                      </button>
                      <button className="flex-1 btn-secondary text-sm py-2 flex items-center justify-center gap-2">
                        <Eye className="w-4 h-4" />
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Results Summary */}
            {filteredRequests.length > 0 && (
              <div className="mt-12 text-center text-sm text-gray-600 dark:text-gray-400">
                Showing {filteredRequests.length} request{filteredRequests.length !== 1 ? 's' : ''}
              </div>
            )}
          </>
        )}
      </div>

      {/* Post Request Form Modal */}
      {showForm && <PostRequestForm />}
    </div>
  );
}
