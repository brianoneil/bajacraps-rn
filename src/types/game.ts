/**
 * Core game types for Baja Craps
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
}

export type GamePhase = 'setup' | 'playing' | 'finished';

export type RollResult =
  | 'point' // Player gets a point (7/11 with no established number)
  | 'crap_out' // Player craps out (2, 3, 12 with no established number)
  | 'establish_number' // Number becomes established (first time)
  | 'made_number' // Player made their established number
  | 'seven_out' // Player rolled 7 before making established number
  | 'continue_rolling'; // Continue rolling with established number (no message)

export interface GameState {
  phase: GamePhase;
  players: [Player, Player];
  currentPlayerIndex: 0 | 1;
  leadingPlayerIndex: 0 | 1 | null;
  establishedNumber: number | null;
  targetScore: number;
  lastRoll: DiceRoll | null;
  lastRollResult: RollResult | null;
  winner: Player | null;
  gameHistory: GameEvent[];
}

export interface GameEvent {
  id: string;
  timestamp: number;
  type: 'roll' | 'score' | 'turn_change' | 'game_start' | 'game_end' | 'reset';
  playerId: string;
  data: {
    roll?: DiceRoll;
    result?: RollResult;
    scoreChange?: number;
    newScore?: number;
    establishedNumber?: number | null;
  };
}

export interface GameSettings {
  targetScore: number;
  playerNames: [string, string];
  soundEnabled: boolean;
  hapticEnabled: boolean;
  onlineName: string;
}

export interface GameContextType {
  gameState: GameState;
  gameSettings: GameSettings;
  rollDice: () => Promise<void>;
  resetGame: () => Promise<void>;
  updatePlayerName: (playerIndex: 0 | 1, name: string) => void;
  updateTargetScore: (score: number) => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
  isRolling: boolean;
  isOnlineMode: boolean;
  isMyTurn: boolean;
}

// Animation types
export interface DiceAnimationState {
  isRolling: boolean;
  duration: number;
  finalValues: DiceRoll | null;
}

// Storage types
export interface PersistedData {
  playerNames: [string, string];
  gameSettings: GameSettings;
  lastGameState?: GameState;
}
