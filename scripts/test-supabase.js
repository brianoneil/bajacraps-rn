/**
 * Test script to verify Supabase connection
 * Run with: node scripts/test-supabase.js
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://nelizepojhlidlhzztou.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5lbGl6ZXBvamhsaWRsaHp6dG91Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzMjI3OTUsImV4cCI6MjA3ODg5ODc5NX0.1nZA81Mrdq7gOPEFAhiqZ_-shqlh61pwFD7a5J49-gI';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testSupabaseConnection() {
  console.log('🧪 Testing Supabase connection...\n');
  
  try {
    // Test 1: Check if tables exist
    console.log('1️⃣  Checking if tables exist...');
    const { data: tables, error: tablesError } = await supabase
      .from('games')
      .select('*')
      .limit(0);
    
    if (tablesError) {
      console.error('❌ Error accessing games table:', tablesError.message);
      console.error('   Make sure you ran the schema.sql file in Supabase SQL Editor!');
      return;
    }
    console.log('✅ Tables exist and are accessible\n');
    
    // Test 2: Create a test game
    console.log('2️⃣  Creating a test game...');
    const testRoomCode = 'TEST' + Math.floor(Math.random() * 100);
    const { data: game, error: createError } = await supabase
      .from('games')
      .insert({
        room_code: testRoomCode,
        host_id: 'test-device-123',
        host_name: 'Test Device',
        status: 'waiting',
      })
      .select()
      .single();
    
    if (createError) {
      console.error('❌ Error creating game:', createError.message);
      return;
    }
    console.log('✅ Game created successfully!');
    console.log('   Room Code:', game.room_code);
    console.log('   Game ID:', game.id);
    console.log('');
    
    // Test 3: Read the game back
    console.log('3️⃣  Reading game back...');
    const { data: readGame, error: readError } = await supabase
      .from('games')
      .select('*')
      .eq('room_code', testRoomCode)
      .single();
    
    if (readError) {
      console.error('❌ Error reading game:', readError.message);
      return;
    }
    console.log('✅ Game read successfully!');
    console.log('   Status:', readGame.status);
    console.log('');
    
    // Test 4: Update the game
    console.log('4️⃣  Updating game (simulating player join)...');
    const { error: updateError } = await supabase
      .from('games')
      .update({
        guest_id: 'test-device-456',
        guest_name: 'Test Guest',
        status: 'active',
      })
      .eq('id', game.id);
    
    if (updateError) {
      console.error('❌ Error updating game:', updateError.message);
      return;
    }
    console.log('✅ Game updated successfully!\n');
    
    // Test 5: Create game state
    console.log('5️⃣  Creating game state...');
    const { error: stateError } = await supabase
      .from('game_states')
      .insert({
        game_id: game.id,
        phase: 'setup',
        current_player_id: 'test-device-123',
        player1_score: 0,
        player2_score: 0,
      });
    
    if (stateError) {
      console.error('❌ Error creating game state:', stateError.message);
      return;
    }
    console.log('✅ Game state created successfully!\n');
    
    // Test 6: Add game history
    console.log('6️⃣  Adding game history...');
    const { error: historyError } = await supabase
      .from('game_history')
      .insert({
        game_id: game.id,
        player_id: 'test-device-123',
        player_name: 'Test Device',
        action_type: 'roll',
        die1: 3,
        die2: 4,
        total: 7,
        result_type: 'point',
      });
    
    if (historyError) {
      console.error('❌ Error adding game history:', historyError.message);
      return;
    }
    console.log('✅ Game history added successfully!\n');
    
    // Test 7: Clean up - delete test game
    console.log('7️⃣  Cleaning up test data...');
    const { error: deleteError } = await supabase
      .from('games')
      .delete()
      .eq('id', game.id);
    
    if (deleteError) {
      console.error('❌ Error deleting test game:', deleteError.message);
      return;
    }
    console.log('✅ Test data cleaned up!\n');
    
    // Success!
    console.log('🎉 All tests passed! Supabase is configured correctly!\n');
    console.log('✨ Next steps:');
    console.log('   1. Enable Realtime replication for tables (if not done)');
    console.log('   2. Start building the UI screens');
    console.log('   3. Test with real devices\n');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Run the test
testSupabaseConnection();

