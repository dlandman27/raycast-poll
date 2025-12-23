-- Daily Poll Extension Database Schema
-- Run this in your Supabase SQL Editor

-- Function to get current date in Eastern Time (ET)
CREATE OR REPLACE FUNCTION get_et_date()
RETURNS text AS $$
  SELECT to_char(now() AT TIME ZONE 'America/New_York', 'YYYY-MM-DD');
$$ LANGUAGE sql STABLE;

-- Polls table
CREATE TABLE IF NOT EXISTS polls (
  poll_date text PRIMARY KEY,
  question text NOT NULL,
  options jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Votes table
CREATE TABLE IF NOT EXISTS votes (
  poll_date text NOT NULL REFERENCES polls(poll_date) ON DELETE CASCADE,
  user_hash text NOT NULL,
  option_index integer NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (poll_date, user_hash),
  CONSTRAINT valid_option_index CHECK (option_index >= 0)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_votes_poll_date ON votes(poll_date);
CREATE INDEX IF NOT EXISTS idx_votes_user_hash ON votes(user_hash);
CREATE INDEX IF NOT EXISTS idx_polls_date ON polls(poll_date);

-- Enable Row Level Security (RLS)
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Policies: Allow all reads, allow inserts for votes
CREATE POLICY "Allow public read access to polls" ON polls
  FOR SELECT USING (true);

CREATE POLICY "Allow public read access to votes" ON votes
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert to votes" ON votes
  FOR INSERT WITH CHECK (true);

