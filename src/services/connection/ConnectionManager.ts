/**
 * Connection Manager - Abstract interface for different connection types
 * This allows us to support Supabase, Bluetooth, and Local WiFi with the same API
 */

export type ConnectionMode = 'local' | 'supabase' | 'bluetooth' | 'wifi';

export type ConnectionStatus = 
  | 'disconnected' 
  | 'connecting' 
  | 'connected' 
  | 'waiting_for_player'
  | 'error';

/**
 * Game state update that gets sent between devices
 */
export interface GameStateUpdate {
  type: 'roll' | 'score' | 'turn_change' | 'game_over' | 'reset' | 'player_joined';
  playerId: string;
  playerName: string;
  timestamp: number;
  data: any;
}

/**
 * Player information
 */
export interface PlayerInfo {
  id: string;
  name: string;
  isHost: boolean;
  score: number;
}

/**
 * Game information
 */
export interface GameInfo {
  roomCode: string;
  hostId: string;
  hostName: string;
  guestId?: string;
  guestName?: string;
  status: 'waiting' | 'active' | 'finished';
  createdAt: Date;
}

/**
 * Configuration for connection
 */
export interface ConnectionConfig {
  mode: ConnectionMode;
  deviceId: string;
  deviceName: string;
}

/**
 * Abstract base class for all connection types
 */
export abstract class ConnectionManager {
  abstract mode: ConnectionMode;
  abstract status: ConnectionStatus;
  
  protected deviceId: string;
  protected deviceName: string;
  protected gameStateCallback?: (update: GameStateUpdate) => void;
  protected playerJoinedCallback?: (player: PlayerInfo) => void;
  protected playerLeftCallback?: () => void;
  protected errorCallback?: (error: Error) => void;
  protected opponentPresenceCallback?: (isActive: boolean) => void;
  
  constructor(config: ConnectionConfig) {
    this.deviceId = config.deviceId;
    this.deviceName = config.deviceName;
  }
  
  /**
   * Create a new game and return the room code
   */
  abstract createGame(): Promise<string>;
  
  /**
   * Join an existing game using a room code
   */
  abstract joinGame(code: string): Promise<boolean>;
  
  /**
   * Send a game state update to the other player
   */
  abstract sendGameState(update: GameStateUpdate): Promise<void>;
  
  /**
   * Disconnect from the current game
   */
  abstract disconnect(): Promise<void>;
  
  /**
   * Get current game info
   */
  abstract getGameInfo(): Promise<GameInfo | null>;
  
  /**
   * Register callback for when game state is received
   */
  onGameStateReceived(callback: (update: GameStateUpdate) => void): void {
    this.gameStateCallback = callback;
  }
  
  /**
   * Register callback for when a player joins
   */
  onPlayerJoined(callback: (player: PlayerInfo) => void): void {
    this.playerJoinedCallback = callback;
  }
  
  /**
   * Register callback for when a player leaves
   */
  onPlayerLeft(callback: () => void): void {
    this.playerLeftCallback = callback;
  }
  
  /**
   * Register callback for connection errors
   */
  onConnectionError(callback: (error: Error) => void): void {
    this.errorCallback = callback;
  }

  /**
   * Register callback for opponent presence changes
   */
  onOpponentPresenceChanged(callback: (isActive: boolean) => void): void {
    this.opponentPresenceCallback = callback;
  }

  /**
   * Update the device name (e.g., when user changes their online name)
   */
  updateDeviceName(name: string): void {
    this.deviceName = name;
  }

  /**
   * Helper to generate a 6-character room code
   */
  protected generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed ambiguous chars
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
  
  /**
   * Helper to validate room code format
   */
  protected isValidRoomCode(code: string): boolean {
    return /^[A-Z0-9]{6}$/.test(code.toUpperCase());
  }
}

