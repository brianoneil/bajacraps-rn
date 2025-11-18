-- Clear All Tables Script
-- WARNING: This will delete ALL data from all game tables!
-- Use this for development/testing only

-- Delete all data (CASCADE will handle foreign keys)
DELETE FROM games;

-- Verify tables are empty
SELECT 'game_history' as table_name, COUNT(*) as row_count FROM game_history
UNION ALL
SELECT 'game_states' as table_name, COUNT(*) as row_count FROM game_states
UNION ALL
SELECT 'games' as table_name, COUNT(*) as row_count FROM games;

