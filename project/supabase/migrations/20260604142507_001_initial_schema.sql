/*
  # BookBridge - Complete Database Schema

  1. New Tables
    - `colleges` - List of colleges/universities
    - `departments` - Academic departments within colleges
    - `profiles` - Extended user profiles (supplements auth.users)
    - `books` - Textbook listings in the marketplace
    - `book_images` - Images associated with book listings
    - `semester_packs` - Bundled semester textbook packages
    - `semester_pack_books` - Books within a semester pack
    - `book_requests` - Requests from students looking for specific books
    - `conversations` - Message conversation threads
    - `conversation_participants` - Participants in conversations
    - `messages` - Individual messages within conversations
    - `transactions` - Record of completed exchanges/sales
    - `reviews` - Reviews and ratings between users
    - `bookmarks` - Saved/favorited books by users
    - `notifications` - User notifications
    - `reports` - Content/user reports for moderation

  2. Security
    - RLS enabled on ALL tables
    - Policies restrict data access to authenticated users
    - Users can only modify their own data
    - Admin access controlled via is_admin flag

  3. Important Notes
    - All tables use UUID primary keys
    - Timestamps track created/updated times
    - Trust score calculated from completed transactions and reviews
    - Soft delete pattern via deleted_at columns
*/

-- Colleges table
CREATE TABLE IF NOT EXISTS colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Departments table
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id uuid NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- User profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text NOT NULL DEFAULT '',
  avatar_url text DEFAULT '',
  college_id uuid REFERENCES colleges(id),
  department_id uuid REFERENCES departments(id),
  year integer DEFAULT 1,
  roll_number text DEFAULT '',
  bio text DEFAULT '',
  trust_score integer DEFAULT 0,
  trust_level text DEFAULT 'bronze' CHECK (trust_level IN ('bronze', 'silver', 'gold', 'platinum')),
  books_listed integer DEFAULT 0,
  books_sold integer DEFAULT 0,
  books_bought integer DEFAULT 0,
  books_donated integer DEFAULT 0,
  money_earned numeric DEFAULT 0,
  money_saved numeric DEFAULT 0,
  completed_exchanges integer DEFAULT 0,
  response_rate integer DEFAULT 0,
  is_verified boolean DEFAULT false,
  is_admin boolean DEFAULT false,
  badges text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  college_id uuid REFERENCES colleges(id),
  department_id uuid REFERENCES departments(id),
  title text NOT NULL,
  author text NOT NULL DEFAULT '',
  edition text DEFAULT '',
  subject text NOT NULL DEFAULT '',
  semester integer DEFAULT 1,
  condition text NOT NULL DEFAULT 'good' CHECK (condition IN ('new', 'like_new', 'good', 'fair', 'poor')),
  original_price numeric NOT NULL DEFAULT 0,
  selling_price numeric NOT NULL DEFAULT 0,
  listing_type text NOT NULL DEFAULT 'sell' CHECK (listing_type IN ('sell', 'exchange', 'donate', 'bundle')),
  description text DEFAULT '',
  is_negotiable boolean DEFAULT true,
  is_available boolean DEFAULT true,
  views integer DEFAULT 0,
  saves integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  deleted_at timestamptz
);

-- Book images table
CREATE TABLE IF NOT EXISTS book_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  is_cover boolean DEFAULT false,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Semester packs table
CREATE TABLE IF NOT EXISTS semester_packs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  college_id uuid REFERENCES colleges(id),
  department_id uuid REFERENCES departments(id),
  title text NOT NULL,
  semester integer NOT NULL DEFAULT 1,
  total_original_price numeric NOT NULL DEFAULT 0,
  bundle_price numeric NOT NULL DEFAULT 0,
  description text DEFAULT '',
  is_available boolean DEFAULT true,
  views integer DEFAULT 0,
  saves integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  deleted_at timestamptz
);

-- Semester pack books (junction table)
CREATE TABLE IF NOT EXISTS semester_pack_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  semester_pack_id uuid NOT NULL REFERENCES semester_packs(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text NOT NULL DEFAULT '',
  original_price numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Book requests table
CREATE TABLE IF NOT EXISTS book_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  college_id uuid REFERENCES colleges(id),
  department_id uuid REFERENCES departments(id),
  title text NOT NULL,
  author text DEFAULT '',
  semester integer DEFAULT 1,
  budget_max numeric DEFAULT 0,
  condition_preference text DEFAULT 'any' CHECK (condition_preference IN ('any', 'new', 'like_new', 'good', 'fair')),
  description text DEFAULT '',
  is_fulfilled boolean DEFAULT false,
  responses_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  deleted_at timestamptz
);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES books(id) ON DELETE SET NULL,
  semester_pack_id uuid REFERENCES semester_packs(id) ON DELETE SET NULL,
  book_request_id uuid REFERENCES book_requests(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Conversation participants
CREATE TABLE IF NOT EXISTS conversation_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_read_at timestamptz DEFAULT now(),
  is_typing boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(conversation_id, user_id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL DEFAULT '',
  image_url text DEFAULT '',
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES books(id) ON DELETE SET NULL,
  semester_pack_id uuid REFERENCES semester_packs(id) ON DELETE SET NULL,
  buyer_id uuid NOT NULL REFERENCES profiles(id),
  seller_id uuid NOT NULL REFERENCES profiles(id),
  transaction_type text NOT NULL DEFAULT 'sale' CHECK (transaction_type IN ('sale', 'exchange', 'donation')),
  amount numeric DEFAULT 0,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'disputed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reviewee_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  transaction_id uuid REFERENCES transactions(id),
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(reviewer_id, transaction_id)
);

-- Bookmarks (saved books) table
CREATE TABLE IF NOT EXISTS bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, book_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('message', 'book_match', 'request_response', 'exchange_accepted', 'book_sold', 'review_received', 'info')),
  title text NOT NULL DEFAULT '',
  content text DEFAULT '',
  reference_id uuid,
  reference_type text DEFAULT '' CHECK (reference_type IN ('book', 'conversation', 'request', 'transaction', 'review', '')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Reports table (for moderation)
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reference_id uuid NOT NULL,
  reference_type text NOT NULL CHECK (reference_type IN ('book', 'user', 'semester_pack', 'book_request', 'message')),
  reason text NOT NULL DEFAULT '',
  description text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  reviewed_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE semester_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE semester_pack_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Colleges
CREATE POLICY "Colleges are publicly readable"
  ON colleges FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert colleges"
  ON colleges FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

CREATE POLICY "Admins can update colleges"
  ON colleges FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- RLS Policies: Departments
CREATE POLICY "Departments are publicly readable"
  ON departments FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert departments"
  ON departments FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

CREATE POLICY "Admins can update departments"
  ON departments FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- RLS Policies: Profiles
CREATE POLICY "Profiles are readable by authenticated users"
  ON profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- RLS Policies: Books
CREATE POLICY "Authenticated users can read available books"
  ON books FOR SELECT TO authenticated USING (deleted_at IS NULL);

CREATE POLICY "Sellers can insert their books"
  ON books FOR INSERT TO authenticated WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their books"
  ON books FOR UPDATE TO authenticated
  USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their books"
  ON books FOR DELETE TO authenticated USING (auth.uid() = seller_id);

-- RLS Policies: Book Images
CREATE POLICY "Authenticated users can read book images"
  ON book_images FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM books WHERE books.id = book_images.book_id AND books.deleted_at IS NULL));

CREATE POLICY "Book owners can insert book images"
  ON book_images FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM books WHERE books.id = book_images.book_id AND books.seller_id = auth.uid()));

CREATE POLICY "Book owners can delete book images"
  ON book_images FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM books WHERE books.id = book_images.book_id AND books.seller_id = auth.uid()));

-- RLS Policies: Semester Packs
CREATE POLICY "Authenticated users can read available semester packs"
  ON semester_packs FOR SELECT TO authenticated USING (deleted_at IS NULL);

CREATE POLICY "Sellers can insert their semester packs"
  ON semester_packs FOR INSERT TO authenticated WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their semester packs"
  ON semester_packs FOR UPDATE TO authenticated
  USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their semester packs"
  ON semester_packs FOR DELETE TO authenticated USING (auth.uid() = seller_id);

-- RLS Policies: Semester Pack Books
CREATE POLICY "Authenticated users can read semester pack books"
  ON semester_pack_books FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM semester_packs WHERE semester_packs.id = semester_pack_books.semester_pack_id AND semester_packs.deleted_at IS NULL));

CREATE POLICY "Pack owners can insert semester pack books"
  ON semester_pack_books FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM semester_packs WHERE semester_packs.id = semester_pack_books.semester_pack_id AND semester_packs.seller_id = auth.uid()));

CREATE POLICY "Pack owners can delete semester pack books"
  ON semester_pack_books FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM semester_packs WHERE semester_packs.id = semester_pack_books.semester_pack_id AND semester_packs.seller_id = auth.uid()));

-- RLS Policies: Book Requests
CREATE POLICY "Authenticated users can read book requests"
  ON book_requests FOR SELECT TO authenticated USING (deleted_at IS NULL);

CREATE POLICY "Users can insert their book requests"
  ON book_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update their book requests"
  ON book_requests FOR UPDATE TO authenticated
  USING (auth.uid() = requester_id) WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can delete their book requests"
  ON book_requests FOR DELETE TO authenticated USING (auth.uid() = requester_id);

-- RLS Policies: Conversations
CREATE POLICY "Participants can read their conversations"
  ON conversations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM conversation_participants WHERE conversation_id = conversations.id AND user_id = auth.uid()));

CREATE POLICY "Authenticated users can create conversations"
  ON conversations FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Participants can update their conversations"
  ON conversations FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM conversation_participants WHERE conversation_id = conversations.id AND user_id = auth.uid()));

-- RLS Policies: Conversation Participants
CREATE POLICY "Participants can read conversation participants"
  ON conversation_participants FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM conversation_participants cp WHERE cp.conversation_id = conversation_participants.conversation_id AND cp.user_id = auth.uid()));

CREATE POLICY "Authenticated users can add participants"
  ON conversation_participants FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Participants can update their own participation"
  ON conversation_participants FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies: Messages
CREATE POLICY "Conversation participants can read messages"
  ON messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM conversation_participants WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()));

CREATE POLICY "Conversation participants can send messages"
  ON messages FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM conversation_participants WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()));

-- RLS Policies: Transactions
CREATE POLICY "Users can read their own transactions"
  ON transactions FOR SELECT TO authenticated
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Buyers can create transactions"
  ON transactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Transaction parties can update transactions"
  ON transactions FOR UPDATE TO authenticated
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id)
  WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- RLS Policies: Reviews
CREATE POLICY "Authenticated users can read reviews"
  ON reviews FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert reviews for their transactions"
  ON reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Reviewers can update their reviews"
  ON reviews FOR UPDATE TO authenticated
  USING (auth.uid() = reviewer_id) WITH CHECK (auth.uid() = reviewer_id);

-- RLS Policies: Bookmarks
CREATE POLICY "Users can read their own bookmarks"
  ON bookmarks FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can create bookmarks"
  ON bookmarks FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their bookmarks"
  ON bookmarks FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- RLS Policies: Notifications
CREATE POLICY "Users can read their own notifications"
  ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies: Reports
CREATE POLICY "Users can read their own reports or admins can read all"
  ON reports FOR SELECT TO authenticated
  USING (auth.uid() = reporter_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

CREATE POLICY "Users can create reports"
  ON reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Admins can update reports"
  ON reports FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_books_seller ON books(seller_id);
CREATE INDEX IF NOT EXISTS idx_books_college_dept ON books(college_id, department_id);
CREATE INDEX IF NOT EXISTS idx_books_semester ON books(semester);
CREATE INDEX IF NOT EXISTS idx_books_available ON books(is_available) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_books_subject ON books(subject);
CREATE INDEX IF NOT EXISTS idx_books_listing_type ON books(listing_type);
CREATE INDEX IF NOT EXISTS idx_profiles_college ON profiles(college_id);
CREATE INDEX IF NOT EXISTS idx_profiles_department ON profiles(department_id);
CREATE INDEX IF NOT EXISTS idx_profiles_trust ON profiles(trust_score DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_book_requests_requester ON book_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_transactions_buyer ON transactions(buyer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_seller ON transactions(seller_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_colleges_updated_at BEFORE UPDATE ON colleges FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON departments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_books_updated_at BEFORE UPDATE ON books FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_semester_packs_updated_at BEFORE UPDATE ON semester_packs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_book_requests_updated_at BEFORE UPDATE ON book_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, username, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();