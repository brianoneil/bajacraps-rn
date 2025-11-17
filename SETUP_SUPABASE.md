# Supabase Setup Instructions

## Step 1: Run the Database Schema

1. Go to your Supabase dashboard: https://app.supabase.com/project/nelizepojhlidlhzztou
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `supabase/schema.sql`
5. Paste it into the SQL editor
6. Click **Run** (or press Cmd/Ctrl + Enter)

You should see a success message. This creates all the necessary tables.

## Step 2: Enable Realtime

1. In the Supabase dashboard, click on **Database** in the left sidebar
2. Click on **Replication** 
3. Find the following tables and enable replication for each:
   - `games`
   - `game_states`
   - `game_history`
4. Toggle the switch to enable replication for each table

## Step 3: Verify Setup

Run this query in the SQL Editor to verify everything is set up:

```sql
-- Check tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('games', 'game_states', 'game_history');

-- Should return 3 rows
```

## Step 4: Test Connection

Once you've completed the above steps, the app should be able to connect to Supabase!

## Troubleshooting

### If you get "relation does not exist" errors:
- Make sure you ran the entire schema.sql file
- Check that you're in the correct project

### If realtime doesn't work:
- Make sure replication is enabled for all three tables
- Check the browser console for any connection errors

### If you get permission errors:
- The RLS policies in the schema allow anyone to read/write (for development)
- In production, you'd want to add proper authentication

## Next Steps

After setup is complete, you can:
1. Test creating a game
2. Test joining a game from another device
3. Test real-time synchronization

