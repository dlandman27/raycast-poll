-- Seed multiple polls for upcoming days
-- Run this in Supabase SQL Editor

-- Insert polls for the next 7 days
INSERT INTO polls (poll_date, question, options)
VALUES 
  -- Today
  (get_et_date(), 'Is cereal soup?', '["Yes", "No", "Chaos"]'::jsonb),
  
  -- Tomorrow
  ((get_et_date()::date + INTERVAL '1 day')::text, 'What is the best programming language?', '["TypeScript", "Python", "Rust", "Go", "JavaScript"]'::jsonb),
  
  -- Day after tomorrow
  ((get_et_date()::date + INTERVAL '2 days')::text, 'Pineapple on pizza?', '["Yes, always", "Never", "Sometimes"]'::jsonb),
  
  -- Day 4
  ((get_et_date()::date + INTERVAL '3 days')::text, 'Best way to start your day?', '["Coffee", "Tea", "Exercise", "Sleep in"]'::jsonb),
  
  -- Day 5
  ((get_et_date()::date + INTERVAL '4 days')::text, 'Tabs or spaces?', '["Tabs", "Spaces", "Both are fine"]'::jsonb),
  
  -- Day 6
  ((get_et_date()::date + INTERVAL '5 days')::text, 'Favorite text editor?', '["VS Code", "Vim", "Neovim", "Cursor", "Other"]'::jsonb),
  
  -- Day 7
  ((get_et_date()::date + INTERVAL '6 days')::text, 'Best operating system?', '["macOS", "Linux", "Windows", "Other"]'::jsonb)
ON CONFLICT (poll_date) DO NOTHING;

-- Verify the polls were created
SELECT poll_date, question, options 
FROM polls 
WHERE poll_date >= get_et_date()
ORDER BY poll_date;

