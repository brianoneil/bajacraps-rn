import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import {
    ConnectionManager,
    ConnectionMode,
    ConnectionStatus,
    GameInfo,
    GameStateUpdate
} from './ConnectionManager';

/**
 * Supabase implementation of ConnectionManager
 * Handles online multiplayer via Supabase Realtime
 */
export class SupabaseConnection extends ConnectionManager {
  mode: ConnectionMode = 'supabase';
  status: ConnectionStatus = 'disconnected';

  private gameId: string | null = null;
  private roomCode: string | null = null;
  private channel: RealtimeChannel | null = null;
  private isHost: boolean = false;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private presenceCheckInterval: NodeJS.Timeout | null = null;
  private hasNotifiedPlayerJoined: boolean = false;
  
  /**
   * Create a new game room
   */
  async createGame(): Promise<string> {
    try {
      this.status = 'connecting';
      
      // Generate unique room code
      const roomCode = this.generateRoomCode();

      console.log('🎮 Creating game with room code:', roomCode);
      console.log('🏷️  Host name being used:', this.deviceName);

      // Create game in database
      const { data: game, error } = await supabase
        .from('games')
        .insert({
          room_code: roomCode,
          host_id: this.deviceId,
          host_name: this.deviceName,
          status: 'waiting',
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Error creating game:', error);
        this.status = 'error';
        throw new Error('Failed to create game');
      }

      console.log('✅ Game created successfully:', game);

      this.gameId = game.id;
      this.roomCode = roomCode;
      this.isHost = true;
      this.status = 'waiting_for_player';
      
      // Initialize game state
      await supabase.from('game_states').insert({
        game_id: game.id,
        phase: 'setup',
        current_player_id: this.deviceId,
        player1_score: 0,
        player2_score: 0,
      });
      
      // Subscribe to game updates
      await this.subscribeToGame();

      // Start heartbeat
      this.startHeartbeat();

      console.log('Game created with code:', roomCode);
      return roomCode;
    } catch (error) {
      this.status = 'error';
      throw error;
    }
  }
  
  /**
   * Join an existing game room
   */
  async joinGame(code: string): Promise<boolean> {
    try {
      this.status = 'connecting';

      console.log('🔍 Attempting to join game with code:', code);

      // Validate room code format
      if (!this.isValidRoomCode(code)) {
        console.error('❌ Invalid room code format:', code);
        this.status = 'error';
        return false;
      }

      const upperCode = code.toUpperCase();
      console.log('🔍 Searching for game with room code:', upperCode);

      // Find game by room code
      const { data: game, error } = await supabase
        .from('games')
        .select('*')
        .eq('room_code', upperCode)
        .eq('status', 'waiting')
        .single();

      console.log('📊 Query result:', { game, error });

      if (error || !game) {
        console.error('❌ Game not found or already started:', error);

        // Try to find ANY game with this code to help debug
        const { data: anyGame, error: debugError } = await supabase
          .from('games')
          .select('*')
          .eq('room_code', upperCode);

        console.log('🔍 Debug query - All games with code', upperCode, ':', anyGame);
        console.log('🔍 Debug query error:', debugError);

        if (anyGame && anyGame.length > 0) {
          console.log('⚠️ Game exists but has status:', anyGame[0].status);
          console.log('⚠️ Game details:', anyGame[0]);
        }

        this.status = 'error';
        return false;
      }
      
      // Check if game is full
      if (game.guest_id) {
        console.error('Game is already full');
        this.status = 'error';
        return false;
      }
      
      // Join the game
      console.log('🏷️  Guest name being used:', this.deviceName);
      const { error: updateError } = await supabase
        .from('games')
        .update({
          guest_id: this.deviceId,
          guest_name: this.deviceName,
          status: 'active',
        })
        .eq('id', game.id);
      
      if (updateError) {
        console.error('Error joining game:', updateError);
        this.status = 'error';
        return false;
      }
      
      this.gameId = game.id;
      this.roomCode = upperCode;
      this.isHost = false;
      this.status = 'connected';
      
      // Subscribe to game updates
      await this.subscribeToGame();

      // Start heartbeat
      this.startHeartbeat();

      // Notify host that player joined
      await this.sendGameState({
        type: 'player_joined',
        playerId: this.deviceId,
        playerName: this.deviceName,
        timestamp: Date.now(),
        data: {
          guestId: this.deviceId,
          guestName: this.deviceName,
        },
      });

      console.log('Joined game:', upperCode);
      return true;
    } catch (error) {
      console.error('Error joining game:', error);
      this.status = 'error';
      return false;
    }
  }
  
  /**
   * Send game state update to other player
   */
  async sendGameState(update: GameStateUpdate): Promise<void> {
    if (!this.gameId) {
      console.error('No active game');
      return;
    }

    try {
      console.log('📤 Sending game state to Supabase:', update);

      // Insert into game_history table
      const historyData: any = {
        game_id: this.gameId,
        player_id: update.playerId,
        player_name: update.playerName,
        action_type: update.type,
      };

      // Extract roll data if present (only for actual rolls, not rolling_start)
      if (update.type === 'roll' && update.data?.roll) {
        historyData.die1 = update.data.roll.die1;
        historyData.die2 = update.data.roll.die2;
        historyData.total = update.data.roll.total;
        historyData.result_type = update.data.result;
      }

      const { error: historyError } = await supabase
        .from('game_history')
        .insert(historyData);

      if (historyError) {
        console.error('Error inserting game history:', historyError);
        throw historyError;
      }

      console.log('✅ Game state sent to Supabase');

      // Update game state if needed
      if (update.type === 'score' || update.type === 'turn_change') {
        await supabase
          .from('game_states')
          .update({
            current_player_id: update.data?.currentPlayerId,
            established_number: update.data?.establishedNumber,
            player1_score: update.data?.player1Score,
            player2_score: update.data?.player2Score,
            phase: update.data?.phase,
          })
          .eq('game_id', this.gameId);
      }
    } catch (error) {
      console.error('Error sending game state:', error);
      if (this.errorCallback) {
        this.errorCallback(error as Error);
      }
    }
  }
  
  /**
   * Disconnect from current game
   */
  async disconnect(): Promise<void> {
    try {
      // Stop heartbeat
      this.stopHeartbeat();

      // Unsubscribe from realtime updates
      if (this.channel) {
        await supabase.removeChannel(this.channel);
        this.channel = null;
      }

      // Update game status if we're leaving
      if (this.gameId) {
        await supabase
          .from('games')
          .update({ status: 'finished' })
          .eq('id', this.gameId);
      }

      this.gameId = null;
      this.roomCode = null;
      this.isHost = false;
      this.hasNotifiedPlayerJoined = false;
      this.status = 'disconnected';

      console.log('Disconnected from game');
    } catch (error) {
      console.error('Error disconnecting:', error);
    }
  }
  
  /**
   * Get current game info
   */
  async getGameInfo(): Promise<GameInfo | null> {
    if (!this.gameId) return null;
    
    try {
      const { data: game, error } = await supabase
        .from('games')
        .select('*')
        .eq('id', this.gameId)
        .single();
      
      if (error || !game) return null;
      
      return {
        roomCode: game.room_code,
        hostId: game.host_id,
        hostName: game.host_name,
        guestId: game.guest_id || undefined,
        guestName: game.guest_name || undefined,
        status: game.status as 'waiting' | 'active' | 'finished',
        createdAt: new Date(game.created_at),
      };
    } catch (error) {
      console.error('Error getting game info:', error);
      return null;
    }
  }
  
  /**
   * Subscribe to realtime game updates
   */
  private async subscribeToGame(): Promise<void> {
    if (!this.gameId) return;
    
    // Subscribe to game_history inserts
    this.channel = supabase
      .channel(`game:${this.gameId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'game_history',
          filter: `game_id=eq.${this.gameId}`,
        },
        (payload) => {
          this.handleGameHistoryUpdate(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'games',
          filter: `id=eq.${this.gameId}`,
        },
        (payload) => {
          console.log('📥 Received game UPDATE event:', payload.new);
          this.handleGameUpdate(payload.new);
        }
      )
      .subscribe((status) => {
        console.log('Subscription status:', status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Successfully subscribed to game updates for game:', this.gameId);
          this.status = this.status === 'waiting_for_player' ? 'waiting_for_player' : 'connected';
        }
      });
  }
  
  /**
   * Handle game history updates from realtime
   */
  private handleGameHistoryUpdate(record: any): void {
    console.log('📥 Received game history update:', record);

    // Don't process our own updates
    if (record.player_id === this.deviceId) {
      console.log('⏭️  Skipping own update');
      return;
    }

    // Convert to GameStateUpdate
    const update: GameStateUpdate = {
      type: record.action_type,
      playerId: record.player_id,
      playerName: record.player_name,
      timestamp: new Date(record.created_at).getTime(),
      data: {},
    };

    // Add roll data if present (only for actual rolls, not rolling_start)
    if (record.action_type === 'roll' && record.die1 && record.die2) {
      update.data = {
        roll: {
          die1: record.die1,
          die2: record.die2,
          total: record.total,
        },
        result: record.result_type,
      };
    }
    // rolling_start events don't need any data

    console.log('📨 Broadcasting update to GameContext:', update);

    // Call the callback
    if (this.gameStateCallback) {
      this.gameStateCallback(update);
    } else {
      console.warn('⚠️  No gameStateCallback registered!');
    }
  }
  
  /**
   * Handle game table updates (player joined, status changed)
   */
  private handleGameUpdate(record: any): void {
    console.log('🔄 handleGameUpdate called:', {
      guest_id: record.guest_id,
      isHost: this.isHost,
      hasNotifiedPlayerJoined: this.hasNotifiedPlayerJoined,
      deviceId: this.deviceId
    });

    // Check if a player joined (only notify once)
    if (record.guest_id && record.guest_id !== this.deviceId && this.isHost && !this.hasNotifiedPlayerJoined) {
      console.log('✅ Player joined! Notifying...');
      this.status = 'connected';
      this.hasNotifiedPlayerJoined = true;

      if (this.playerJoinedCallback) {
        this.playerJoinedCallback({
          id: record.guest_id,
          name: record.guest_name,
          isHost: false,
          score: 0,
        });
      }
    }

    // Check if game finished
    if (record.status === 'finished' && this.playerLeftCallback) {
      this.playerLeftCallback();
    }
  }

  /**
   * Start sending heartbeat to show we're still connected
   */
  private startHeartbeat(): void {
    // Send heartbeat every 15 seconds
    this.heartbeatInterval = setInterval(() => {
      this.sendHeartbeat();
    }, 15000);

    // Send initial heartbeat immediately
    this.sendHeartbeat();

    // Check opponent's presence every 30 seconds
    this.presenceCheckInterval = setInterval(() => {
      this.checkOpponentPresence();
    }, 30000);
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    if (this.presenceCheckInterval) {
      clearInterval(this.presenceCheckInterval);
      this.presenceCheckInterval = null;
    }
  }

  /**
   * Send heartbeat to update last_seen timestamp
   */
  private async sendHeartbeat(): Promise<void> {
    if (!this.gameId) return;

    try {
      const field = this.isHost ? 'host_last_seen' : 'guest_last_seen';
      await supabase
        .from('games')
        .update({ [field]: new Date().toISOString() })
        .eq('id', this.gameId);
    } catch (error) {
      console.error('Error sending heartbeat:', error);
    }
  }

  /**
   * Check if opponent is still present
   */
  private async checkOpponentPresence(): Promise<void> {
    if (!this.gameId) return;

    try {
      const { data: game, error } = await supabase
        .from('games')
        .select('host_last_seen, guest_last_seen')
        .eq('id', this.gameId)
        .single();

      if (error || !game) return;

      const opponentField = this.isHost ? 'guest_last_seen' : 'host_last_seen';
      const opponentLastSeen = game[opponentField];

      if (opponentLastSeen) {
        const lastSeenTime = new Date(opponentLastSeen).getTime();
        const now = Date.now();
        const timeSinceLastSeen = now - lastSeenTime;

        // If opponent hasn't been seen in 60 seconds, they might be disconnected
        const isActive = timeSinceLastSeen <= 60000;

        if (!isActive) {
          console.warn('⚠️ Opponent may be disconnected (last seen:', timeSinceLastSeen / 1000, 'seconds ago)');
        }

        // Notify callback of presence status
        if (this.opponentPresenceCallback) {
          this.opponentPresenceCallback(isActive);
        }
      } else {
        // No heartbeat yet, opponent might not have joined
        if (this.opponentPresenceCallback) {
          this.opponentPresenceCallback(false);
        }
      }
    } catch (error) {
      console.error('Error checking opponent presence:', error);
    }
  }
}

