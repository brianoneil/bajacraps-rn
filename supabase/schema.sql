-- Baja Craps Online Multiplayer Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Games table
CREATE TABLE IF NOT EXISTS games (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_code TEXT UNIQUE NOT NULL,
  host_id TEXT NOT NULL,
  host_name TEXT NOT NULL,
  guest_id TEXT,
  guest_name TEXT,
  status TEXT NOT NULL DEFAULT 'waiting', -- waiting, active, finished
  host_last_seen TIMESTAMP WITH TIME ZONE,
  guest_last_seen TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '24 hours'
);

-- Game state table (stores current game state)
CREATE TABLE IF NOT EXISTS game_states (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  phase TEXT NOT NULL DEFAULT 'setup', -- setup, rolling, finished
  current_player_id TEXT NOT NULL,
  established_number INTEGER,
  player1_score INTEGER DEFAULT 0,
  player2_score INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(game_id)
);

-- Game history table (stores all moves/rolls)
CREATE TABLE IF NOT EXISTS game_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  player_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  action_type TEXT NOT NULL, -- roll, establish, made_point, crap_out, seven_out, win
  die1 INTEGER,
  die2 INTEGER,
  total INTEGER,
  result_type TEXT, -- point, crap_out, seven_out, establish_number, made_number
  established_number INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_games_room_code ON games(room_code);
CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
CREATE INDEX IF NOT EXISTS idx_games_expires_at ON games(expires_at);
CREATE INDEX IF NOT EXISTS idx_game_history_game_id ON game_history(game_id);
CREATE INDEX IF NOT EXISTS idx_game_states_game_id ON game_states(game_id);

-- Enable Row Level Security
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Allow anyone to read/write (since we're not using auth)
-- In production, you'd want more restrictive policies

-- Games policies
DROP POLICY IF EXISTS "Anyone can create games" ON games;
CREATE POLICY "Anyone can create games" ON games FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can read games" ON games;
CREATE POLICY "Anyone can read games" ON games FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can update games" ON games;
CREATE POLICY "Anyone can update games" ON games FOR UPDATE USING (true);

-- Game states policies
DROP POLICY IF EXISTS "Anyone can insert game states" ON game_states;
CREATE POLICY "Anyone can insert game states" ON game_states FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can read game states" ON game_states;
CREATE POLICY "Anyone can read game states" ON game_states FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can update game states" ON game_states;
CREATE POLICY "Anyone can update game states" ON game_states FOR UPDATE USING (true);

-- Game history policies
DROP POLICY IF EXISTS "Anyone can insert game history" ON game_history;
CREATE POLICY "Anyone can insert game history" ON game_history FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can read game history" ON game_history;
CREATE POLICY "Anyone can read game history" ON game_history FOR SELECT USING (true);

-- Function to clean up expired games (run periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_games()
RETURNS void AS $$
BEGIN
  DELETE FROM games WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to update game updated_at timestamp
CREATE OR REPLACE FUNCTION update_game_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_games_timestamp ON games;
CREATE TRIGGER update_games_timestamp
  BEFORE UPDATE ON games
  FOR EACH ROW
  EXECUTE FUNCTION update_game_timestamp();

DROP TRIGGER IF EXISTS update_game_states_timestamp ON game_states;
CREATE TRIGGER update_game_states_timestamp
  BEFORE UPDATE ON game_states
  FOR EACH ROW
  EXECUTE FUNCTION update_game_timestamp();

-- Enable realtime for tables
-- Note: You may need to enable this in the Supabase dashboard under Database > Replication
-- ALTER PUBLICATION supabase_realtime ADD TABLE games;
-- ALTER PUBLICATION supabase_realtime ADD TABLE game_states;
-- ALTER PUBLICATION supabase_realtime ADD TABLE game_history;

-- Sample query to test
-- SELECT * FROM games WHERE status = 'waiting' AND expires_at > NOW();

