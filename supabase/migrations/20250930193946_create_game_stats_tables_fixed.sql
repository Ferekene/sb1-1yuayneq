/*
  # Dragon's Treasure Game Statistics Schema

  ## Overview
  This migration creates tables for storing player session data, game history, 
  and statistics for the Dragon's Treasure slot game.

  ## New Tables
  
  ### `player_sessions`
  - Stores session-level statistics and information
  
  ### `spin_history`
  - Stores individual spin results and details
  
  ### `game_settings`
  - Stores user preferences and settings per session

  ## Security
  - Enable RLS on all tables
  - Tables are accessible without authentication for demo purposes
  - In production, implement proper authentication policies

  ## Indexes
  - Optimized for quick lookups and time-based queries
*/

-- Create player_sessions table
CREATE TABLE IF NOT EXISTS player_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  last_activity timestamptz DEFAULT now(),
  total_spins integer DEFAULT 0,
  total_wagered bigint DEFAULT 0,
  total_won bigint DEFAULT 0,
  biggest_win bigint DEFAULT 0,
  biggest_multiplier numeric DEFAULT 0,
  free_spins_triggered integer DEFAULT 0,
  bonus_buys integer DEFAULT 0,
  currency text DEFAULT 'USD'
);

-- Create spin_history table
CREATE TABLE IF NOT EXISTS spin_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES player_sessions(id) ON DELETE CASCADE,
  spin_time timestamptz DEFAULT now(),
  bet_amount bigint NOT NULL,
  win_amount bigint DEFAULT 0,
  mode text DEFAULT 'base',
  multiplier numeric DEFAULT 1,
  free_spins_active boolean DEFAULT false,
  board_state jsonb,
  win_lines jsonb
);

-- Create game_settings table
CREATE TABLE IF NOT EXISTS game_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text UNIQUE NOT NULL,
  sound_volume numeric DEFAULT 0.7,
  music_volume numeric DEFAULT 0.4,
  is_muted boolean DEFAULT false,
  turbo_mode boolean DEFAULT false,
  show_animations boolean DEFAULT true,
  language text DEFAULT 'en',
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_player_sessions_session_id ON player_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_player_sessions_created_at ON player_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_spin_history_session_id ON spin_history(session_id);
CREATE INDEX IF NOT EXISTS idx_spin_history_spin_time ON spin_history(spin_time DESC);
CREATE INDEX IF NOT EXISTS idx_game_settings_session_id ON game_settings(session_id);

-- Enable Row Level Security
ALTER TABLE player_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE spin_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Allow all operations for now (can be restricted in production)
CREATE POLICY "Allow all access to player_sessions"
  ON player_sessions FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all access to spin_history"
  ON spin_history FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all access to game_settings"
  ON game_settings FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create function to update last_activity timestamp
CREATE OR REPLACE FUNCTION update_session_activity()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE player_sessions
  SET last_activity = now()
  WHERE id = NEW.session_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update last_activity
DROP TRIGGER IF EXISTS trigger_update_session_activity ON spin_history;
CREATE TRIGGER trigger_update_session_activity
AFTER INSERT ON spin_history
FOR EACH ROW
EXECUTE FUNCTION update_session_activity();
