
-- Create test users in auth.users (the trigger will create basic profiles)
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change_token_new, recovery_token)
VALUES
  ('a1b2c3d4-0001-4000-8000-000000000001', 'priya.sharma@iitd.ac.in', crypt('TestPass123!', gen_salt('bf')), NOW(), '{"full_name":"Priya Sharma","username":"priya_sharma","college":"IIT Delhi","department":"Computer Science","year":"4","roll_number":"CS2021042"}', NOW(), NOW(), '', '', ''),
  ('a1b2c3d4-0001-4000-8000-000000000002', 'arjun.mehta@nitt.edu', crypt('TestPass123!', gen_salt('bf')), NOW(), '{"full_name":"Arjun Mehta","username":"arjun_mehta","college":"NIT Trichy","department":"Computer Science","year":"4","roll_number":"CS2021067"}', NOW(), NOW(), '', '', ''),
  ('a1b2c3d4-0001-4000-8000-000000000003', 'rahul.verma@bits-pilani.ac.in', crypt('TestPass123!', gen_salt('bf')), NOW(), '{"full_name":"Rahul Verma","username":"rahul_verma","college":"BITS Pilani","department":"Computer Science","year":"3","roll_number":"CS2022034"}', NOW(), NOW(), '', '', ''),
  ('a1b2c3d4-0001-4000-8000-000000000004', 'sneha.patel@vit.ac.in', crypt('TestPass123!', gen_salt('bf')), NOW(), '{"full_name":"Sneha Patel","username":"sneha_patel","college":"VIT Vellore","department":"Computer Science","year":"5","roll_number":"CS2020019"}', NOW(), NOW(), '', '', ''),
  ('a1b2c3d4-0001-4000-8000-000000000005', 'vikram.singh@dtu.ac.in', crypt('TestPass123!', gen_salt('bf')), NOW(), '{"full_name":"Vikram Singh","username":"vikram_singh","college":"DTU","department":"Computer Science","year":"4","roll_number":"CS2021088"}', NOW(), NOW(), '', '', ''),
  ('a1b2c3d4-0001-4000-8000-000000000006', 'ananya.gupta@iiit.ac.in', crypt('TestPass123!', gen_salt('bf')), NOW(), '{"full_name":"Ananya Gupta","username":"ananya_gupta","college":"IIIT Hyderabad","department":"Computer Science","year":"3","roll_number":"CS2022056"}', NOW(), NOW(), '', '', '')
ON CONFLICT (id) DO NOTHING;

-- Update the profiles that were created by the trigger
UPDATE profiles SET
  trust_score = 85, trust_level = 'gold', is_verified = true, badges = '{"early_adopter","top_seller"}',
  books_listed = 12, books_sold = 8, money_earned = 4800, money_saved = 3200, completed_exchanges = 3, response_rate = 95
WHERE id = 'a1b2c3d4-0001-4000-8000-000000000001';

UPDATE profiles SET
  trust_score = 92, trust_level = 'platinum', is_verified = true, badges = '{"early_adopter","trusted"}',
  books_listed = 15, books_sold = 12, money_earned = 7200, money_saved = 5500, completed_exchanges = 5, response_rate = 98
WHERE id = 'a1b2c3d4-0001-4000-8000-000000000002';

UPDATE profiles SET
  trust_score = 45, trust_level = 'silver', is_verified = true, badges = '{}',
  books_listed = 6, books_sold = 2, money_earned = 900, money_saved = 1500, completed_exchanges = 1, response_rate = 80
WHERE id = 'a1b2c3d4-0001-4000-8000-000000000003';

UPDATE profiles SET
  trust_score = 72, trust_level = 'gold', is_verified = true, badges = '{"early_adopter"}',
  books_listed = 9, books_sold = 6, money_earned = 3600, money_saved = 2800, completed_exchanges = 2, response_rate = 90
WHERE id = 'a1b2c3d4-0001-4000-8000-000000000004';

UPDATE profiles SET
  trust_score = 55, trust_level = 'silver', is_verified = true, badges = '{}',
  books_listed = 8, books_sold = 4, money_earned = 2000, money_saved = 1800, completed_exchanges = 2, response_rate = 85
WHERE id = 'a1b2c3d4-0001-4000-8000-000000000005';

UPDATE profiles SET
  trust_score = 20, trust_level = 'bronze', is_verified = true, badges = '{}',
  books_listed = 3, books_sold = 0, money_earned = 0, money_saved = 600, completed_exchanges = 0, response_rate = 60
WHERE id = 'a1b2c3d4-0001-4000-8000-000000000006';

-- Seed books
INSERT INTO books (id, seller_id, college_id, department_id, title, author, edition, subject, semester, condition, original_price, selling_price, listing_type, description, is_negotiable, is_available, views, saves)
VALUES
  ('b1b2c3d4-0001-4000-8000-000000000001', 'a1b2c3d4-0001-4000-8000-000000000001', 'cdfaff10-156d-4859-b995-001d48c9b924', '3126af1c-3253-49d3-aa29-636ac7029487', 'Database System Concepts', 'Abraham Silberschatz', '7th Edition', 'DBMS', 4, 'good', 850, 350, 'sell', 'Minor highlights in first 3 chapters. All pages intact. Great for semester exam prep.', true, true, 142, 23),
  ('b1b2c3d4-0001-4000-8000-000000000002', 'a1b2c3d4-0001-4000-8000-000000000001', 'cdfaff10-156d-4859-b995-001d48c9b924', '3126af1c-3253-49d3-aa29-636ac7029487', 'Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', '8th Edition', 'Discrete Mathematics', 3, 'like_new', 750, 400, 'sell', 'Barely used. No markings or highlights. Bought new this semester.', false, true, 89, 15),
  ('b1b2c3d4-0001-4000-8000-000000000003', 'a1b2c3d4-0001-4000-8000-000000000002', '850f41ad-8d06-4f4a-8ec8-53208c3d9c27', 'ab0c1464-14db-408b-8755-773e353c0b72', 'Introduction to Algorithms', 'Thomas H. Cormen', '4th Edition', 'DAA', 4, 'like_new', 1200, 600, 'sell', 'Pristine condition. Only used for reference. No notes or underlines.', false, true, 234, 45),
  ('b1b2c3d4-0001-4000-8000-000000000004', 'a1b2c3d4-0001-4000-8000-000000000002', '850f41ad-8d06-4f4a-8ec8-53208c3d9c27', 'ab0c1464-14db-408b-8755-773e353c0b72', 'Computer Networking: A Top-Down Approach', 'James Kurose', '8th Edition', 'Computer Networks', 5, 'good', 950, 500, 'sell', 'Some highlighted sections. Great for understanding networking fundamentals.', true, true, 156, 31),
  ('b1b2c3d4-0001-4000-8000-000000000005', 'a1b2c3d4-0001-4000-8000-000000000003', 'c6392d41-f26d-41cd-8e86-9cd92f83eab8', '01799623-b5e8-44a5-b20a-6c5c44ba6529', 'Computer Organization and Design', 'David A. Patterson', '6th Edition', 'COA', 3, 'fair', 750, 250, 'donate', 'Worn cover but all pages are intact and readable. Good for a semester.', false, true, 67, 8),
  ('b1b2c3d4-0001-4000-8000-000000000006', 'a1b2c3d4-0001-4000-8000-000000000004', '2dc5c0d3-2a02-435b-8cf8-0314d2e68814', '2a259705-6e7f-4a3c-a84e-90e7a438ffb9', 'Operating System Concepts', 'Abraham Silberschatz', '10th Edition', 'Operating Systems', 4, 'good', 900, 400, 'exchange', 'Looking to exchange for a Data Structures book. Good condition with some notes.', false, true, 98, 12),
  ('b1b2c3d4-0001-4000-8000-000000000007', 'a1b2c3d4-0001-4000-8000-000000000004', '2dc5c0d3-2a02-435b-8cf8-0314d2e68814', '2a259705-6e7f-4a3c-a84e-90e7a438ffb9', 'Data Structures and Algorithm Analysis in C', 'Mark Allen Weiss', '2nd Edition', 'DSA', 3, 'like_new', 800, 450, 'sell', 'Excellent condition. Only opened a few times. Comes with my personal notes booklet.', true, true, 112, 19),
  ('b1b2c3d4-0001-4000-8000-000000000008', 'a1b2c3d4-0001-4000-8000-000000000005', '7e47d1e8-737b-400c-a2af-e12f7afcfbe6', '46bede07-650c-4d83-80ad-fdf7194321f3', 'Digital Design', 'M. Morris Mano', '6th Edition', 'Digital Logic', 3, 'good', 650, 300, 'sell', 'Standard textbook for digital logic. Some practice problems solved in pencil.', true, true, 76, 10),
  ('b1b2c3d4-0001-4000-8000-000000000009', 'a1b2c3d4-0001-4000-8000-000000000005', '7e47d1e8-737b-400c-a2af-e12f7afcfbe6', '46bede07-650c-4d83-80ad-fdf7194321f3', 'Engineering Mathematics', 'B.S. Grewal', '44th Edition', 'Mathematics', 2, 'fair', 550, 200, 'sell', 'Well-used but complete. Perfect for passing Maths-II.', true, true, 45, 5),
  ('b1b2c3d4-0001-4000-8000-000000000010', 'a1b2c3d4-0001-4000-8000-000000000006',
    (SELECT id FROM colleges WHERE name = 'IIIT Hyderabad'),
    (SELECT id FROM departments WHERE name = 'Computer Science' AND college_id = (SELECT id FROM colleges WHERE name = 'IIIT Hyderabad') LIMIT 1),
    'Java: The Complete Reference', 'Herbert Schildt', '12th Edition', 'Java', 3, 'like_new', 700, 300, 'sell', 'Bought for OOP course. Almost new, barely used for 2 months.', true, true, 88, 14),
  ('b1b2c3d4-0001-4000-8000-000000000011', 'a1b2c3d4-0001-4000-8000-000000000006',
    (SELECT id FROM colleges WHERE name = 'IIIT Hyderabad'),
    (SELECT id FROM departments WHERE name = 'Computer Science' AND college_id = (SELECT id FROM colleges WHERE name = 'IIIT Hyderabad') LIMIT 1),
    'Python Crash Course', 'Eric Matthes', '3rd Edition', 'Python', 2, 'new', 650, 380, 'sell', 'Brand new, never opened. Changed course and no longer need it.', false, true, 103, 22),
  ('b1b2c3d4-0001-4000-8000-000000000012', 'a1b2c3d4-0001-4000-8000-000000000001', 'cdfaff10-156d-4859-b995-001d48c9b924', '3126af1c-3253-49d3-aa29-636ac7029487', 'Signals and Systems', 'Alan V. Oppenheim', '2nd Edition', 'Signals & Systems', 5, 'good', 950, 450, 'sell', 'Essential for ECE/EEE students. Some chapter summaries written.', true, true, 55, 7),
  ('b1b2c3d4-0001-4000-8000-000000000013', 'a1b2c3d4-0001-4000-8000-000000000002', '850f41ad-8d06-4f4a-8ec8-53208c3d9c27', 'ab0c1464-14db-408b-8755-773e353c0b72', 'Machine Learning', 'Tom M. Mitchell', '1st Edition', 'ML', 6, 'good', 1100, 550, 'sell', 'Classic ML textbook. Great for introduction to the field.', true, true, 178, 38),
  ('b1b2c3d4-0001-4000-8000-000000000014', 'a1b2c3d4-0001-4000-8000-000000000003', 'c6392d41-f26d-41cd-8e86-9cd92f83eab8', '01799623-b5e8-44a5-b20a-6c5c44ba6529', 'Theory of Computation', 'Michael Sipser', '3rd Edition', 'TOC', 5, 'like_new', 800, 420, 'sell', 'Clean copy, no markings. One of the best TOC textbooks.', false, true, 92, 16)
ON CONFLICT DO NOTHING;

-- Seed book images with Pexels URLs
INSERT INTO book_images (book_id, image_url, is_cover, display_order)
VALUES
  ('b1b2c3d4-0001-4000-8000-000000000001', 'https://images.pexels.com/photos/1741230/pexels-photo-1741230.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000002', 'https://images.pexels.com/photos/414612/pexels-photo-414612.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000003', 'https://images.pexels.com/photos/256450/pexels-photo-256450.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000004', 'https://images.pexels.com/photos/159878/books-pexels-159878.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000005', 'https://images.pexels.com/photos/102914/pexels-photo-102914.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000006', 'https://images.pexels.com/photos/1906437/pexels-photo-1906437.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000007', 'https://images.pexels.com/photos/374725/pexels-photo-374725.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000008', 'https://images.pexels.com/photos/694740/pexels-photo-694740.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000009', 'https://images.pexels.com/photos/6349065/pexels-photo-6349065.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000010', 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000011', 'https://images.pexels.com/photos/5740761/pexels-photo-5740761.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000012', 'https://images.pexels.com/photos/2589141/pexels-photo-2589141.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000013', 'https://images.pexels.com/photos/8288448/pexels-photo-8288448.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0),
  ('b1b2c3d4-0001-4000-8000-000000000014', 'https://images.pexels.com/photos/4597029/pexels-photo-4597029.jpeg?auto=compress&cs=tinysrgb&w=400', true, 0)
ON CONFLICT DO NOTHING;

-- Seed semester packs
INSERT INTO semester_packs (id, seller_id, college_id, department_id, title, semester, total_original_price, bundle_price, description, is_available, views, saves)
VALUES
  ('c1b2c3d4-0001-4000-8000-000000000001', 'a1b2c3d4-0001-4000-8000-000000000002', '850f41ad-8d06-4f4a-8ec8-53208c3d9c27', 'ab0c1464-14db-408b-8755-773e353c0b72', 'CSE Semester 4 Pack', 4, 3900, 1800, 'Complete set of textbooks for CSE 4th semester. All books in great condition. Save over 50%!', true, 89, 14),
  ('c1b2c3d4-0001-4000-8000-000000000002', 'a1b2c3d4-0001-4000-8000-000000000001', 'cdfaff10-156d-4859-b995-001d48c9b924', '3126af1c-3253-49d3-aa29-636ac7029487', 'CSE Semester 3 Pack', 3, 2900, 1200, 'All textbooks needed for 3rd semester Computer Science. Like-new condition, no markings.', true, 67, 9)
ON CONFLICT DO NOTHING;

-- Seed semester pack books
INSERT INTO semester_pack_books (semester_pack_id, title, author, original_price)
VALUES
  ('c1b2c3d4-0001-4000-8000-000000000001', 'Operating System Concepts', 'Abraham Silberschatz', 900),
  ('c1b2c3d4-0001-4000-8000-000000000001', 'Database System Concepts', 'Abraham Silberschatz', 850),
  ('c1b2c3d4-0001-4000-8000-000000000001', 'Introduction to Algorithms', 'Thomas H. Cormen', 1200),
  ('c1b2c3d4-0001-4000-8000-000000000001', 'Computer Networking: A Top-Down Approach', 'James Kurose', 950),
  ('c1b2c3d4-0001-4000-8000-000000000002', 'Computer Organization and Design', 'David A. Patterson', 750),
  ('c1b2c3d4-0001-4000-8000-000000000002', 'Java: The Complete Reference', 'Herbert Schildt', 700),
  ('c1b2c3d4-0001-4000-8000-000000000002', 'Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', 650),
  ('c1b2c3d4-0001-4000-8000-000000000002', 'Data Structures and Algorithm Analysis in C', 'Mark Allen Weiss', 800)
ON CONFLICT DO NOTHING;

-- Seed book requests
INSERT INTO book_requests (requester_id, college_id, department_id, title, author, semester, budget_max, condition_preference, description, is_fulfilled, responses_count)
VALUES
  ('a1b2c3d4-0001-4000-8000-000000000003', 'c6392d41-f26d-41cd-8e86-9cd92f83eab8', '01799623-b5e8-44a5-b20a-6c5c44ba6529', 'Computer Networks', 'James Kurose', 5, 400, 'good', 'Need the 8th edition preferred but any will do. Budget is tight.', false, 3),
  ('a1b2c3d4-0001-4000-8000-000000000005', '7e47d1e8-737b-400c-a2af-e12f7afcfbe6', '46bede07-650c-4d83-80ad-fdf7194321f3', 'Digital Signal Processing', 'John G. Proakis', 6, 300, 'any', 'Any edition is fine. Just need it for the course.', false, 1),
  ('a1b2c3d4-0001-4000-8000-000000000006',
    (SELECT id FROM colleges WHERE name = 'IIIT Hyderabad'),
    (SELECT id FROM departments WHERE name = 'Computer Science' AND college_id = (SELECT id FROM colleges WHERE name = 'IIIT Hyderabad') LIMIT 1),
    'Engineering Mathematics', 'B.S. Grewal', 2, 250, 'fair', 'Need the 44th edition for Maths-II course. Any condition is fine.', false, 5)
ON CONFLICT DO NOTHING;

-- Seed notifications for test users
INSERT INTO notifications (user_id, type, title, content, reference_id, reference_type, is_read)
VALUES
  ('a1b2c3d4-0001-4000-8000-000000000001', 'book_match', 'New book match!', 'A book matching your request "Database System Concepts" is now available', 'b1b2c3d4-0001-4000-8000-000000000001', 'book', false),
  ('a1b2c3d4-0001-4000-8000-000000000001', 'message', 'New message from Arjun', 'Arjun Mehta is interested in your DBMS book', NULL, '', false),
  ('a1b2c3d4-0001-4000-8000-000000000001', 'info', 'Welcome to BookBridge!', 'Start by listing your textbooks or browsing the marketplace', NULL, '', true),
  ('a1b2c3d4-0001-4000-8000-000000000002', 'book_sold', 'Book sold!', 'Your listing "Introduction to Algorithms" has been purchased', 'b1b2c3d4-0001-4000-8000-000000000003', 'book', true),
  ('a1b2c3d4-0001-4000-8000-000000000002', 'review_received', 'New review', 'Priya Sharma left you a 5-star review', NULL, '', false),
  ('a1b2c3d4-0001-4000-8000-000000000003', 'request_response', 'Response to your request', 'Someone responded to your book request for Computer Networks', NULL, 'request', false)
ON CONFLICT DO NOTHING;
