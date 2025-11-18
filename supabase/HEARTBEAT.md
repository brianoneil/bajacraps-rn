# Heartbeat System

## Overview

The heartbeat system monitors player presence in online games to detect when a player disconnects or becomes inactive.

## How It Works

### Client Side (SupabaseConnection.ts)

1. **Sending Heartbeats**
   - Every 15 seconds, each player updates their `last_seen` timestamp in the database
   - Host updates `host_last_seen`, guest updates `guest_last_seen`
   - Starts automatically when creating or joining a game
   - Stops when disconnecting

2. **Checking Opponent Presence**
   - Every 30 seconds, checks opponent's `last_seen` timestamp
   - If opponent hasn't been seen in 60+ seconds, logs a warning
   - Could be extended to show UI notification or disconnect

### Database Schema

The `games` table has two new columns:
- `host_last_seen` - Timestamp of host's last heartbeat
- `guest_last_seen` - Timestamp of guest's last heartbeat

## Setup

### For New Databases
The columns are included in `schema.sql`. Just run the full schema.

### For Existing Databases
Run the migration:
```sql
-- In Supabase SQL Editor
\i supabase/add_heartbeat_columns.sql
```

Or manually:
```sql
ALTER TABLE games 
ADD COLUMN IF NOT EXISTS host_last_seen TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS guest_last_seen TIMESTAMP WITH TIME ZONE;
```

## Configuration

Current settings (in `SupabaseConnection.ts`):
- Heartbeat interval: 15 seconds
- Presence check interval: 30 seconds
- Disconnect threshold: 60 seconds

These can be adjusted based on your needs.

## Future Enhancements

Potential improvements:
- Show "Connection Lost" UI when opponent disconnects
- Auto-reconnect logic
- Graceful game pause when connection is unstable
- Configurable timeout thresholds

