export interface College {
  id: string;
  name: string;
  city: string;
  state: string;
}

export interface Department {
  id: string;
  college_id: string;
  name: string;
  code: string;
}

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string;
  college_id: string | null;
  department_id: string | null;
  year: number;
  roll_number: string;
  bio: string;
  trust_score: number;
  trust_level: 'bronze' | 'silver' | 'gold' | 'platinum';
  books_listed: number;
  books_sold: number;
  books_bought: number;
  books_donated: number;
  money_earned: number;
  money_saved: number;
  completed_exchanges: number;
  response_rate: number;
  is_verified: boolean;
  is_admin: boolean;
  badges: string[];
  created_at: string;
  updated_at: string;
  college?: College;
  department?: Department;
}

export interface Book {
  id: string;
  seller_id: string;
  college_id: string | null;
  department_id: string | null;
  title: string;
  author: string;
  edition: string;
  subject: string;
  semester: number;
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  original_price: number;
  selling_price: number;
  listing_type: 'sell' | 'exchange' | 'donate' | 'bundle';
  description: string;
  is_negotiable: boolean;
  is_available: boolean;
  views: number;
  saves: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  seller?: Profile;
  college?: College;
  department?: Department;
  images?: BookImage[];
  is_saved?: boolean;
}

export interface BookImage {
  id: string;
  book_id: string;
  image_url: string;
  is_cover: boolean;
  display_order: number;
}

export interface SemesterPack {
  id: string;
  seller_id: string;
  college_id: string | null;
  department_id: string | null;
  title: string;
  semester: number;
  total_original_price: number;
  bundle_price: number;
  description: string;
  is_available: boolean;
  views: number;
  saves: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  seller?: Profile;
  college?: College;
  department?: Department;
  pack_books?: SemesterPackBook[];
}

export interface SemesterPackBook {
  id: string;
  semester_pack_id: string;
  title: string;
  author: string;
  original_price: number;
}

export interface BookRequest {
  id: string;
  requester_id: string;
  college_id: string | null;
  department_id: string | null;
  title: string;
  author: string;
  semester: number;
  budget_max: number;
  condition_preference: 'any' | 'new' | 'like_new' | 'good' | 'fair';
  description: string;
  is_fulfilled: boolean;
  responses_count: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  requester?: Profile;
  college?: College;
  department?: Department;
}

export interface Conversation {
  id: string;
  book_id: string | null;
  semester_pack_id: string | null;
  book_request_id: string | null;
  created_at: string;
  updated_at: string;
  participants?: ConversationParticipant[];
  last_message?: Message;
  unread_count?: number;
  book?: Book;
}

export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  last_read_at: string;
  is_typing: boolean;
  profile?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  image_url: string;
  message_type: 'text' | 'image' | 'system';
  is_read: boolean;
  created_at: string;
  sender?: Profile;
}

export interface Transaction {
  id: string;
  book_id: string | null;
  semester_pack_id: string | null;
  buyer_id: string;
  seller_id: string;
  transaction_type: 'sale' | 'exchange' | 'donation';
  amount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'disputed';
  created_at: string;
  updated_at: string;
  book?: Book;
  buyer?: Profile;
  seller?: Profile;
}

export interface Review {
  id: string;
  reviewer_id: string;
  reviewee_id: string;
  transaction_id: string | null;
  rating: number;
  comment: string;
  created_at: string;
  reviewer?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'message' | 'book_match' | 'request_response' | 'exchange_accepted' | 'book_sold' | 'review_received' | 'info';
  title: string;
  content: string;
  reference_id: string | null;
  reference_type: 'book' | 'conversation' | 'request' | 'transaction' | 'review' | '';
  is_read: boolean;
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reference_id: string;
  reference_type: 'book' | 'user' | 'semester_pack' | 'book_request' | 'message';
  reason: string;
  description: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  reviewed_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  book_id: string;
  created_at: string;
}
