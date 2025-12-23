-- Quick script to seed today's poll
-- Run this in Supabase SQL Editor

-- First, check what today's date is in ET
SELECT get_et_date() AS today_et;

-- Then insert a poll for today (this uses the function directly)
INSERT INTO polls (poll_date, question, options)
VALUES 
  (get_et_date(), 'Is cereal soup?', '["Yes", "No", "Chaos"]'::jsonb)
ON CONFLICT (poll_date) DO NOTHING;

-- Verify it was created
SELECT * FROM polls WHERE poll_date = get_et_date();

