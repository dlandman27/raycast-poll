-- Seed historical polls (past dates) for testing Previous Polls feature
-- Run this in Supabase SQL Editor

-- Get today's date for reference
SELECT get_et_date() AS today_et;

-- Insert polls for the past 7 days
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

-- Add some fake votes to make it more interesting
-- Note: These use fake user hashes, but they'll work for display purposes
INSERT INTO votes (poll_date, user_hash, option_index)
SELECT 
  poll_date,
  'fake_user_' || generate_series(1, 10 + (random() * 20)::int),
  (random() * (jsonb_array_length(options) - 1))::int
FROM polls
WHERE poll_date < get_et_date()
ON CONFLICT (poll_date, user_hash) DO NOTHING;

-- Verify the polls were created
SELECT 
  poll_date, 
  question, 
  (SELECT COUNT(*) FROM votes WHERE votes.poll_date = polls.poll_date) as vote_count
FROM polls 
WHERE poll_date < get_et_date()
ORDER BY poll_date DESC;

