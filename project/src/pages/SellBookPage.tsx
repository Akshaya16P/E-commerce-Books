import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../lib/toast';
import { insertBook, fetchColleges, fetchDepartments } from '../lib/hooks';
import type { College, Department } from '../lib/types';
import {
  ChevronLeft, ChevronRight, Upload, X, Check, Star,
  BookOpen, DollarSign, Gift, Package, Eye, AlertCircle, Sparkles, Loader
} from 'lucide-react';
import type { Book } from '../lib/types';

interface BookFormData {
  // Step 1: Book Information
  title: string;
  author: string;
  subject: string;
  department_id: string;
  college_id: string;
  semester: string;
  edition: string;
  description: string;

  // Step 2: Images
  images: { id: string; src: string }[];
  coverImageId: string | null;

  // Step 3: Condition
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor' | '';

  // Step 4: Pricing & Listing Type
  listingType: 'sell' | 'exchange' | 'donate' | 'bundle' | '';
  originalPrice: string;
  sellingPrice: string;
  isNegotiable: boolean;
  exchangeFor: string;
}

const DEMO_PLACEHOLDER_IMAGES = [
  'https://images.pexels.com/photos/1741230/pexels-photo-1741230.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/414612/pexels-photo-414612.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/256450/pexels-photo-256450.jpeg?auto=compress&cs=tinysrgb&w=400',
];

const CONDITION_OPTIONS = [
  {
    id: 'new',
    name: 'New',
    description: 'Brand new, never used',
    icon: Sparkles,
  },
  {
    id: 'like_new',
    name: 'Like New',
    description: 'Barely used, no marks',
    icon: Star,
  },
  {
    id: 'good',
    name: 'Good',
    description: 'Minor highlights/notes',
    icon: BookOpen,
  },
  {
    id: 'fair',
    name: 'Fair',
    description: 'Visible wear, all pages intact',
    icon: AlertCircle,
  },
  {
    id: 'poor',
    name: 'Poor',
    description: 'Heavy wear, some damage',
    icon: X,
  },
];

const LISTING_TYPE_OPTIONS = [
  {
    id: 'sell',
    name: 'Sell',
    description: 'List for a price',
    icon: DollarSign,
  },
  {
    id: 'exchange',
    name: 'Exchange',
    description: 'Trade for another book',
    icon: Package,
  },
  {
    id: 'donate',
    name: 'Donate',
    description: 'Give away for free',
    icon: Gift,
  },
  {
    id: 'bundle',
    name: 'Bundle',
    description: 'Sell as semester pack',
    icon: Package,
  },
];

const STEPS = [
  { number: 1, label: 'Book Info' },
  { number: 2, label: 'Images' },
  { number: 3, label: 'Condition' },
  { number: 4, label: 'Pricing' },
  { number: 5, label: 'Preview' },
  { number: 6, label: 'Publish' },
];

export default function SellBookPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isPublishing, setIsPublishing] = useState(false);
  const [formData, setFormData] = useState<BookFormData>({
    title: '',
    author: '',
    subject: '',
    department_id: '',
    college_id: '',
    semester: '',
    edition: '',
    description: '',
    images: [],
    coverImageId: null,
    condition: '',
    listingType: '',
    originalPrice: '',
    sellingPrice: '',
    isNegotiable: false,
    exchangeFor: '',
  });

  const [publishSuccess, setPublishSuccess] = useState(false);
  const [colleges, setColleges] = useState<College[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [collegesData, deptsData] = await Promise.all([fetchColleges(), fetchDepartments()]);
        setColleges(collegesData);
        setDepartments(deptsData);
      } catch (err) {
        console.error('Error loading colleges/departments:', err);
      }
    };
    loadData();
  }, []);

  const filteredDepartments = formData.college_id
    ? departments.filter(d => d.college_id === formData.college_id)
    : departments;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Please log in to sell a book
          </h1>
          <button
            onClick={() => navigate('/login')}
            className="btn-primary"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Validation helpers
  const isStep1Valid = formData.title && formData.author && formData.subject && formData.department_id && formData.college_id && formData.semester;
  const isStep2Valid = formData.images.length > 0 && formData.coverImageId;
  const isStep3Valid = formData.condition;
  const isStep4Valid =
    formData.listingType &&
    (formData.listingType === 'sell'
      ? formData.originalPrice && formData.sellingPrice
      : formData.listingType === 'exchange'
        ? formData.exchangeFor
        : true);

  const getStepValidation = (step: number) => {
    switch (step) {
      case 1:
        return isStep1Valid;
      case 2:
        return isStep2Valid;
      case 3:
        return isStep3Valid;
      case 4:
        return isStep4Valid;
      default:
        return true;
    }
  };

  const handleNextStep = () => {
    if (getStepValidation(currentStep) && currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePublish = async () => {
    if (!user) {
      addToast('error', 'You must be logged in to publish a book');
      return;
    }

    setIsPublishing(true);
    try {
      const coverImage = formData.images.find(img => img.id === formData.coverImageId);

      const bookData: Partial<Book> = {
        seller_id: user.id,
        college_id: formData.college_id || null,
        department_id: formData.department_id || null,
        title: formData.title,
        author: formData.author,
        edition: formData.edition,
        subject: formData.subject,
        semester: parseInt(formData.semester),
        condition: formData.condition as Book['condition'],
        original_price: parseInt(formData.originalPrice) || 0,
        selling_price: parseInt(formData.sellingPrice) || 0,
        listing_type: formData.listingType as Book['listing_type'],
        description: formData.description,
        is_negotiable: formData.isNegotiable,
        is_available: true,
        views: 0,
        saves: 0,
      };

      const createdBook = await insertBook(bookData);

      if (formData.images.length > 0) {
        const { supabase } = await import('../lib/supabase');
        for (const image of formData.images) {
          const isCover = image.id === formData.coverImageId;
          const { error: insertError } = await supabase
            .from('book_images')
            .insert({
              book_id: createdBook.id,
              image_url: image.src,
              is_cover: isCover,
              display_order: formData.images.indexOf(image),
            });

          if (insertError) {
            console.error('Error inserting image:', insertError);
          }
        }
      }

      setPublishSuccess(true);
      addToast('success', 'Book listed successfully!');
      setTimeout(() => {
        navigate('/dashboard/listings');
      }, 2000);
    } catch (error) {
      console.error('Publish error:', error);
      addToast('error', error instanceof Error ? error.message : 'Failed to publish book');
      setIsPublishing(false);
    }
  };

  const getPriceRecommendation = () => {
    if (!formData.originalPrice || !formData.condition) return { min: 0, max: 0 };

    const originalPrice = parseInt(formData.originalPrice, 10);
    const ranges: Record<string, [number, number]> = {
      new: [0.5, 0.6],
      like_new: [0.4, 0.5],
      good: [0.3, 0.4],
      fair: [0.2, 0.3],
      poor: [0.1, 0.2],
    };

    const [minPercent, maxPercent] = ranges[formData.condition] || [0, 0];
    return {
      min: Math.floor(originalPrice * minPercent),
      max: Math.floor(originalPrice * maxPercent),
    };
  };

  const useRecommendedPrice = () => {
    const recommendation = getPriceRecommendation();
    const midPrice = Math.floor((recommendation.min + recommendation.max) / 2);
    setFormData((prev) => ({
      ...prev,
      sellingPrice: midPrice.toString(),
    }));
  };

  const addDemoImages = () => {
    const newImages = DEMO_PLACEHOLDER_IMAGES.map((src, idx) => ({
      id: `img-${Date.now()}-${idx}`,
      src,
    }));
    setFormData((prev) => ({
      ...prev,
      images: newImages,
      coverImageId: newImages[0]?.id || null,
    }));
  };

  const removeImage = (imageId: string) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((img) => img.id !== imageId),
      coverImageId: prev.coverImageId === imageId ? null : prev.coverImageId,
    }));
  };

  return (
    <div className="min-h-screen gradient-hero gradient-mesh dark:gradient-mesh-dark p-4 sm:p-6 py-8">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Sell Your Book
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            List your textbook on BookBridge and reach thousands of students
          </p>
        </div>

        {/* Step Progress Bar */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            {STEPS.map((step, idx) => (
              <div key={step.number} className="flex items-center flex-1">
                {/* Step Circle */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
                    currentStep > step.number
                      ? 'bg-success-500 text-white'
                      : currentStep === step.number
                        ? 'bg-primary-500 text-white ring-4 ring-primary-500/30'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {currentStep > step.number ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.number
                  )}
                </div>

                {/* Connecting Line */}
                {idx < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 transition-all duration-300 ${
                      currentStep > step.number
                        ? 'bg-success-500'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step Labels */}
          <div className="flex justify-between text-xs font-medium text-gray-600 dark:text-gray-400">
            {STEPS.map((step) => (
              <span key={step.number}>{step.label}</span>
            ))}
          </div>
        </div>

        {/* Main Content Card */}
        <div className="glass-card p-6 sm:p-8 animate-fade-in-up">
          {/* Step 1: Book Information */}
          {currentStep === 1 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Book Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Enter book title"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Author *
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, author: e.target.value }))
                    }
                    placeholder="Enter author name"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    placeholder="e.g. Data Structures"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    College *
                  </label>
                  <select
                    value={formData.college_id}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, college_id: e.target.value, department_id: '' }))
                    }
                    className="input-field"
                  >
                    <option value="">Select college</option>
                    {colleges.map((college) => (
                      <option key={college.id} value={college.id}>
                        {college.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Department *
                  </label>
                  <select
                    value={formData.department_id}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, department_id: e.target.value }))
                    }
                    className="input-field"
                  >
                    <option value="">Select department</option>
                    {filteredDepartments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Semester *
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, semester: e.target.value }))
                    }
                    className="input-field"
                  >
                    <option value="">Select semester</option>
                    {Array.from({ length: 8 }, (_, i) => i + 1).map((sem) => (
                      <option key={sem} value={sem}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Edition
                  </label>
                  <input
                    type="text"
                    value={formData.edition}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, edition: e.target.value }))
                    }
                    placeholder="e.g. 3rd Edition"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Add details about the book condition, any markings, etc."
                  rows={4}
                  className="input-field resize-none"
                />
              </div>
            </div>
          )}

          {/* Step 2: Upload Images */}
          {currentStep === 2 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Upload Images
              </h2>

              {formData.images.length === 0 ? (
                <>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-8 text-center bg-gray-50 dark:bg-gray-800/50">
                    <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Drop images here
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      or click to browse (Max 5 images)
                    </p>
                    <button
                      onClick={addDemoImages}
                      className="btn-primary"
                    >
                      Add Demo Images
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                    For demo purposes, we're showing placeholder images
                  </p>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                    {formData.images.map((image) => (
                      <div
                        key={image.id}
                        className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                          formData.coverImageId === image.id
                            ? 'border-primary-500 ring-2 ring-primary-500/50'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <img
                          src={image.src}
                          alt="book"
                          className="w-full h-32 object-cover"
                        />

                        {/* Cover Selector */}
                        <label className="absolute bottom-2 left-2 flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="coverImage"
                            checked={formData.coverImageId === image.id}
                            onChange={() =>
                              setFormData((prev) => ({
                                ...prev,
                                coverImageId: image.id,
                              }))
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-xs text-white font-medium">Cover</span>
                        </label>

                        {/* Remove Button */}
                        <button
                          onClick={() => removeImage(image.id)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {formData.images.length < 5 && (
                    <button
                      onClick={addDemoImages}
                      className="w-full py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
                    >
                      Add More Images
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* Step 3: Condition */}
          {currentStep === 3 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Book Condition
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {CONDITION_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.id}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          condition: option.id as BookFormData['condition'],
                        }))
                      }
                      className={`p-4 rounded-xl border-2 transition-all text-center ${
                        formData.condition === option.id
                          ? 'border-primary-500 bg-primary-500/10 dark:bg-primary-500/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <Icon className={`w-6 h-6 mx-auto mb-2 ${
                        formData.condition === option.id
                          ? 'text-primary-500'
                          : 'text-gray-600 dark:text-gray-400'
                      }`} />
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        {option.name}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Pricing & Listing Type */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Pricing & Listing Type
              </h2>

              {/* Listing Type Cards */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  How would you like to list this book?
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {LISTING_TYPE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.id}
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            listingType: option.id as BookFormData['listingType'],
                            originalPrice: '',
                            sellingPrice: '',
                            exchangeFor: '',
                          }))
                        }
                        className={`p-4 rounded-xl border-2 transition-all text-center ${
                          formData.listingType === option.id
                            ? 'border-primary-500 bg-primary-500/10 dark:bg-primary-500/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <Icon className={`w-6 h-6 mx-auto mb-2 ${
                          formData.listingType === option.id
                            ? 'text-primary-500'
                            : 'text-gray-600 dark:text-gray-400'
                        }`} />
                        <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-1">
                          {option.name}
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sell Type Options */}
              {formData.listingType === 'sell' && (
                <div className="space-y-5 p-5 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Original Price (₹) *
                      </label>
                      <input
                        type="number"
                        value={formData.originalPrice}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            originalPrice: e.target.value,
                          }))
                        }
                        placeholder="0"
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Selling Price (₹) *
                      </label>
                      <input
                        type="number"
                        value={formData.sellingPrice}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            sellingPrice: e.target.value,
                          }))
                        }
                        placeholder="0"
                        className="input-field"
                      />
                    </div>
                  </div>

                  {/* Price Recommendation */}
                  {formData.originalPrice && formData.condition && (
                    <div className="p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                        AI Price Recommendation
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Based on condition and original price, we recommend:
                      </p>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Recommended Range:
                          </span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            ₹{getPriceRecommendation().min} - ₹{getPriceRecommendation().max}
                          </span>
                        </div>
                        <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="absolute h-full bg-gradient-to-r from-primary-400 to-accent-400"
                            style={{
                              left: `${(getPriceRecommendation().min / parseInt(formData.originalPrice || '1')) * 100}%`,
                              right: `${100 - (getPriceRecommendation().max / parseInt(formData.originalPrice || '1')) * 100}%`,
                            }}
                          />
                        </div>
                        <button
                          onClick={useRecommendedPrice}
                          className="w-full py-2 bg-primary-500/20 hover:bg-primary-500/30 text-primary-600 dark:text-primary-400 rounded-lg font-medium transition-colors text-sm"
                        >
                          Use Recommended Price
                        </button>
                      </div>
                    </div>
                  )}

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isNegotiable}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          isNegotiable: e.target.checked,
                        }))
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Price is negotiable
                    </span>
                  </label>
                </div>
              )}

              {/* Exchange Type Options */}
              {formData.listingType === 'exchange' && (
                <div className="space-y-3 p-5 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    What book would you like in exchange? *
                  </label>
                  <input
                    type="text"
                    value={formData.exchangeFor}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, exchangeFor: e.target.value }))
                    }
                    placeholder="e.g. Data Structures - Mark Allen Weiss"
                    className="input-field"
                  />
                </div>
              )}

              {/* Donate Type Options */}
              {formData.listingType === 'donate' && (
                <div className="p-5 bg-success-50 dark:bg-success-950/20 border border-success-200 dark:border-success-800 rounded-xl">
                  <p className="text-success-700 dark:text-success-300 font-medium">
                    Great! Your book will be listed as a free donation. Buyers can contact you to arrange pickup.
                  </p>
                </div>
              )}

              {/* Bundle Type Options */}
              {formData.listingType === 'bundle' && (
                <div className="p-5 bg-info-50 dark:bg-info-950/20 border border-info-200 dark:border-info-800 rounded-xl">
                  <p className="text-info-700 dark:text-info-300 font-medium">
                    Semester packs let you bundle multiple books for a single price. You'll be redirected to create your pack after publishing.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 5: Preview */}
          {currentStep === 5 && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Preview Your Listing
              </h2>

              {/* Book Card Preview */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Cover Image */}
                  <div className="sm:col-span-1">
                    {formData.images.find((img) => img.id === formData.coverImageId) && (
                      <img
                        src={formData.images.find((img) => img.id === formData.coverImageId)!.src}
                        alt="cover"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    )}
                  </div>

                  {/* Book Details */}
                  <div className="sm:col-span-2 space-y-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {formData.title || 'Book Title'}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {formData.author || 'Author Name'}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-primary-500/20 text-primary-600 dark:text-primary-400 rounded-full text-xs font-medium">
                        {formData.subject || 'Subject'}
                      </span>
                      <span className="px-3 py-1 bg-accent-500/20 text-accent-600 dark:text-accent-400 rounded-full text-xs font-medium">
                        {formData.condition
                          ? CONDITION_OPTIONS.find((c) => c.id === formData.condition)?.name
                          : 'Condition'}
                      </span>
                      <span className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium">
                        Semester {formData.semester || '-'}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {formData.department || 'Department'}
                      </p>
                    </div>

                    {formData.listingType === 'sell' && (
                      <div className="pt-3 border-t border-gray-300 dark:border-gray-600">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                            ₹{formData.sellingPrice || '0'}
                          </span>
                          <span className="text-sm line-through text-gray-500 dark:text-gray-500">
                            ₹{formData.originalPrice || '0'}
                          </span>
                          {formData.originalPrice && formData.sellingPrice && (
                            <span className="text-xs font-semibold text-success-600 dark:text-success-400">
                              {Math.round(
                                ((parseInt(formData.originalPrice) - parseInt(formData.sellingPrice)) /
                                  parseInt(formData.originalPrice)) *
                                100
                              )}
                              % off
                            </span>
                          )}
                        </div>
                        {formData.isNegotiable && (
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            Price negotiable
                          </p>
                        )}
                      </div>
                    )}

                    {formData.listingType === 'exchange' && (
                      <div className="pt-3 border-t border-gray-300 dark:border-gray-600">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          <span className="font-semibold">Looking for:</span> {formData.exchangeFor}
                        </p>
                      </div>
                    )}

                    {formData.listingType === 'donate' && (
                      <div className="pt-3 border-t border-gray-300 dark:border-gray-600">
                        <p className="text-sm font-semibold text-success-600 dark:text-success-400">
                          Free - Donation
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Edit Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="py-2 text-sm text-primary-600 dark:text-primary-400 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
                >
                  Edit Info
                </button>
                <button
                  onClick={() => setCurrentStep(2)}
                  className="py-2 text-sm text-primary-600 dark:text-primary-400 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
                >
                  Edit Images
                </button>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="py-2 text-sm text-primary-600 dark:text-primary-400 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
                >
                  Edit Condition
                </button>
              </div>

              {formData.description && (
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Description
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {formData.description}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 6: Publish */}
          {currentStep === 6 && (
            <div className="space-y-5 animate-fade-in">
              {publishSuccess ? (
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-success-500/20 rounded-full mb-4 animate-scale-in">
                    <Check className="w-8 h-8 text-success-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Listing Published!
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Your book is now live on BookBridge marketplace. You'll be redirected to your dashboard shortly.
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Ready to Publish?
                  </h2>

                  <div className="space-y-3 p-5 bg-primary-50 dark:bg-primary-950/20 border border-primary-200 dark:border-primary-800 rounded-xl">
                    <p className="text-primary-900 dark:text-primary-100 font-medium">
                      Your listing is ready to go live!
                    </p>
                    <ul className="text-sm text-primary-800 dark:text-primary-200 space-y-2">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <span>Book information complete</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <span>Cover image selected</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <span>Condition specified</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <span>Pricing configured</span>
                      </li>
                    </ul>
                  </div>

                  {/* Summary Card */}
                  <div className="p-5 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 space-y-3">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Summary
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Title</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {formData.title}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Author</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {formData.author}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Condition</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {CONDITION_OPTIONS.find((c) => c.id === formData.condition)?.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">
                          {formData.listingType === 'sell' ? 'Price' : 'Type'}
                        </p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {formData.listingType === 'sell'
                            ? `₹${formData.sellingPrice}`
                            : formData.listingType.charAt(0).toUpperCase() +
                            formData.listingType.slice(1)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handlePublish}
                    disabled={isPublishing}
                    className="w-full btn-primary py-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isPublishing ? (
                      <>
                        <Loader className="w-5 h-5 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-5 h-5" />
                        Publish Now
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        {!publishSuccess && (
          <div className="mt-6 flex items-center justify-between gap-4 animate-fade-in-up">
            <button
              onClick={handlePrevStep}
              disabled={currentStep === 1}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                currentStep === 1
                  ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
              Back
            </button>

            {currentStep < 6 && (
              <button
                onClick={handleNextStep}
                disabled={!getStepValidation(currentStep)}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${
                  !getStepValidation(currentStep)
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                Next
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
