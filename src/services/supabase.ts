import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://nelizepojhlidlhzztou.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5lbGl6ZXBvamhsaWRsaHp6dG91Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzMjI3OTUsImV4cCI6MjA3ODg5ODc5NX0.1nZA81Mrdq7gOPEFAhiqZ_-shqlh61pwFD7a5J49-gI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false, // We're not using Supabase auth
    autoRefreshToken: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

/**
 * Database types for TypeScript
 */
export interface Database {
  public: {
    Tables: {
      games: {
        Row: {
          id: string;
          room_code: string;
          host_id: string;
          host_name: string;
          guest_id: string | null;
          guest_name: string | null;
          status: 'waiting' | 'active' | 'finished';
          created_at: string;
          updated_at: string;
          expires_at: string;
        };
        Insert: {
          id?: string;
          room_code: string;
          host_id: string;
          host_name: string;
          guest_id?: string | null;
          guest_name?: string | null;
          status?: 'waiting' | 'active' | 'finished';
          created_at?: string;
          updated_at?: string;
          expires_at?: string;
        };
        Update: {
          id?: string;
          room_code?: string;
          host_id?: string;
          host_name?: string;
          guest_id?: string | null;
          guest_name?: string | null;
          status?: 'waiting' | 'active' | 'finished';
          created_at?: string;
          updated_at?: string;
          expires_at?: string;
        };
      };
      game_states: {
        Row: {
          id: string;
          game_id: string;
          phase: 'setup' | 'rolling' | 'finished';
          current_player_id: string;
          established_number: number | null;
          player1_score: number;
          player2_score: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          phase?: 'setup' | 'rolling' | 'finished';
          current_player_id: string;
          established_number?: number | null;
          player1_score?: number;
          player2_score?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          phase?: 'setup' | 'rolling' | 'finished';
          current_player_id?: string;
          established_number?: number | null;
          player1_score?: number;
          player2_score?: number;
          updated_at?: string;
        };
      };
      game_history: {
        Row: {
          id: string;
          game_id: string;
          player_id: string;
          player_name: string;
          action_type: string;
          die1: number | null;
          die2: number | null;
          total: number | null;
          result_type: string | null;
          established_number: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          player_id: string;
          player_name: string;
          action_type: string;
          die1?: number | null;
          die2?: number | null;
          total?: number | null;
          result_type?: string | null;
          established_number?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          player_id?: string;
          player_name?: string;
          action_type?: string;
          die1?: number | null;
          die2?: number | null;
          total?: number | null;
          result_type?: string | null;
          established_number?: number | null;
          created_at?: string;
        };
      };
    };
  };
}

