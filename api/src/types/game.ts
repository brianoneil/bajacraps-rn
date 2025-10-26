/**
 * Shared types for multiplayer Baja Craps API
 */

export type DiceFace = 1 | 2 | 3 | 4 | 5 | 6;

export interface DiceRoll {
  die1: DiceFace;
  die2: DiceFace;
  total: number;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  isActive: boolean;
  deviceId: string;
  connectedAt: number;
}

export type GamePhase = 'waiting' | 'playing' | 'finished';

export type RollResult = 
  | 'point'
  | 'crap_out'
  | 'establish_number'
  | 'made_number'
  | 'seven_out'
  | 'continue_rolling';

export interface GameState {
  id: string;
  phase: GamePhase;
  players: Player[];
  currentPlayerIndex: 0 | 1;
  leadingPlayerIndex: 0 | 1 | null;
  establishedNumber: number | null;
  targetScore: number;
  lastRoll: DiceRoll | null;
  lastRollResult: RollResult | null;
  winner: Player | null;
  createdAt: number;
  updatedAt: number;
}

export interface GameRoom {
  id: string;
  code: string; // 6-digit room code
  gameState: GameState;
  createdAt: number;
  lastActivity: number;
  maxPlayers: number;
}

// WebSocket message types
export type WSMessageType = 
  | 'join_room'
  | 'leave_room'
  | 'roll_dice'
  | 'game_state_update'
  | 'player_joined'
  | 'player_left'
  | 'error';

export interface WSMessage {
  type: WSMessageType;
  roomId?: string;
  playerId?: string;
  data?: any;
  timestamp: number;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export interface CreateRoomResponse {
  roomId: string;
  roomCode: string;
  gameState: GameState;
}

export interface JoinRoomResponse {
  roomId: string;
  playerId: string;
  gameState: GameState;
}
