-- Complete seed script: Creates polls for past, today, and future
-- Run this in Supabase SQL Editor to get a full set of test data

-- Get today's date for reference
SELECT get_et_date() AS today_et;

-- ============================================
-- PAST POLLS (for Previous Polls feature)
-- ============================================
INSERT INTO polls (poll_date, question, options)
VALUES 
  -- 7 days ago
  ((get_et_date()::date - INTERVAL '7 days')::text, 'What is your favorite programming language?', '["TypeScript", "Python", "Rust", "Go", "JavaScript"]'::jsonb),
  
  -- 6 days ago
  ((get_et_date()::date - INTERVAL '6 days')::text, 'Pineapple on pizza?', '["Yes, always", "Never", "Sometimes"]'::jsonb),
  
  -- 5 days ago
  ((get_et_date()::date - INTERVAL '5 days')::text, 'Best way to start your day?', '["Coffee", "Tea", "Exercise", "Sleep in"]'::jsonb),
  
  -- 4 days ago
  ((get_et_date()::date - INTERVAL '4 days')::text, 'Tabs or spaces?', '["Tabs", "Spaces", "Both are fine"]'::jsonb),
  
  -- 3 days ago
  ((get_et_date()::date - INTERVAL '3 days')::text, 'Favorite text editor?', '["VS Code", "Vim", "Neovim", "Cursor", "Other"]'::jsonb),
  
  -- 2 days ago
  ((get_et_date()::date - INTERVAL '2 days')::text, 'Best operating system?', '["macOS", "Linux", "Windows", "Other"]'::jsonb),
  
  -- Yesterday
  ((get_et_date()::date - INTERVAL '1 day')::text, 'Is cereal soup?', '["Yes", "No", "Chaos"]'::jsonb)
ON CONFLICT (poll_date) DO NOTHING;

-- ============================================
-- TODAY'S POLL
-- ============================================
INSERT INTO polls (poll_date, question, options)
VALUES 
  (get_et_date(), 'What is the best way to learn programming?', '["Build projects", "Read books", "Take courses", "Pair programming"]'::jsonb)
ON CONFLICT (poll_date) DO UPDATE
SET question = EXCLUDED.question,
    options = EXCLUDED.options;

-- ============================================
-- FUTURE POLLS
-- ============================================
INSERT INTO polls (poll_date, question, options)
VALUES 
  -- Tomorrow
  ((get_et_date()::date + INTERVAL '1 day')::text, 'Is cereal soup?', '["Yes", "No", "Chaos"]'::jsonb),
  
  -- Day after tomorrow
  ((get_et_date()::date + INTERVAL '2 days')::text, 'What is the best programming language?', '["TypeScript", "Python", "Rust", "Go"]'::jsonb),
  
  -- Day 4
  ((get_et_date()::date + INTERVAL '3 days')::text, 'Pineapple on pizza?', '["Yes, always", "Never", "Sometimes"]'::jsonb),
  
  -- Day 5
  ((get_et_date()::date + INTERVAL '4 days')::text, 'Best way to start your day?', '["Coffee", "Tea", "Exercise", "Sleep in"]'::jsonb),
  
  -- Day 6
  ((get_et_date()::date + INTERVAL '5 days')::text, 'Tabs or spaces?', '["Tabs", "Spaces", "Both are fine"]'::jsonb),
  
  -- Day 7
  ((get_et_date()::date + INTERVAL '6 days')::text, 'Favorite text editor?', '["VS Code", "Vim", "Neovim", "Cursor", "Other"]'::jsonb)
ON CONFLICT (poll_date) DO NOTHING;

-- ============================================
-- ADD FAKE VOTES TO PAST POLLS
-- ============================================
-- This creates random votes for historical polls to make them look realistic
INSERT INTO votes (poll_date, user_hash, option_index)
SELECT 
  poll_date,
  'fake_user_' || generate_series(1, 10 + (random() * 20)::int),
  (random() * (jsonb_array_length(options) - 1))::int
FROM polls
WHERE poll_date < get_et_date()
ON CONFLICT (poll_date, user_hash) DO NOTHING;

-- ============================================
-- VERIFY RESULTS
-- ============================================
-- Show all polls with vote counts
SELECT 
  poll_date,
  CASE 
    WHEN poll_date < get_et_date() THEN '📅 Past'
    WHEN poll_date = get_et_date() THEN '⭐ Today'
    ELSE '🔮 Future'
  END as status,
  question,
  (SELECT COUNT(*) FROM votes WHERE votes.poll_date = polls.poll_date) as vote_count
FROM polls 
ORDER BY poll_date DESC
LIMIT 20;

