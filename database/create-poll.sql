-- Quick helper: Create a poll for a specific date
-- Replace the values below and run in Supabase SQL Editor

-- Option 1: Create poll for today
INSERT INTO polls (poll_date, question, options)
VALUES 
  (get_et_date(), 'Your question here?', '["Option 1", "Option 2", "Option 3"]'::jsonb)
ON CONFLICT (poll_date) DO UPDATE
SET question = EXCLUDED.question,
    options = EXCLUDED.options;

-- Option 2: Create poll for a specific date
-- INSERT INTO polls (poll_date, question, options)
-- VALUES 
--   ('2025-01-20', 'Your question here?', '["Option 1", "Option 2", "Option 3"]'::jsonb)
-- ON CONFLICT (poll_date) DO UPDATE
-- SET question = EXCLUDED.question,
--     options = EXCLUDED.options;

-- Check what today's date is in ET
SELECT get_et_date() AS today_et;

