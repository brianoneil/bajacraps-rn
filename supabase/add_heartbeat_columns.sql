-- Migration: Add heartbeat columns to games table
-- Run this in your Supabase SQL Editor if you already have the games table created

-- Add heartbeat columns
ALTER TABLE games 
ADD COLUMN IF NOT EXISTS host_last_seen TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS guest_last_seen TIMESTAMP WITH TIME ZONE;

-- Add comment
COMMENT ON COLUMN games.host_last_seen IS 'Last heartbeat timestamp from host player';
COMMENT ON COLUMN games.guest_last_seen IS 'Last heartbeat timestamp from guest player';

