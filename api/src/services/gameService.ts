import { v4 as uuidv4 } from 'uuid';
import { GameRoom, GameState, Player, DiceRoll, RollResult } from '../types/game';

/**
 * In-memory game service for managing rooms and game state
 * In production, this would be backed by a database
 */
class GameService {
  private rooms: Map<string, GameRoom> = new Map();
  private roomCodes: Map<string, string> = new Map(); // code -> roomId mapping

  /**
   * Generate a unique 6-digit room code
   */
  private generateRoomCode(): string {
    let code: string;
    do {
      code = Math.floor(100000 + Math.random() * 900000).toString();
    } while (this.roomCodes.has(code));
    return code;
  }

  /**
   * Create a new game room
   */
  createRoom(hostPlayerName: string, hostDeviceId: string, targetScore: number = 5): GameRoom {
    const roomId = uuidv4();
    const roomCode = this.generateRoomCode();
    const now = Date.now();

    const hostPlayer: Player = {
      id: uuidv4(),
      name: hostPlayerName,
      score: 0,
      isActive: true,
      deviceId: hostDeviceId,
      connectedAt: now
    };

    const gameState: GameState = {
      id: uuidv4(),
      phase: 'waiting',
      players: [hostPlayer],
      currentPlayerIndex: 0,
      leadingPlayerIndex: null,
      establishedNumber: null,
      targetScore,
      lastRoll: null,
      lastRollResult: null,
      winner: null,
      createdAt: now,
      updatedAt: now
    };

    const room: GameRoom = {
      id: roomId,
      code: roomCode,
      gameState,
      createdAt: now,
      lastActivity: now,
      maxPlayers: 2
    };

    this.rooms.set(roomId, room);
    this.roomCodes.set(roomCode, roomId);

    console.log(`Created room ${roomCode} (${roomId}) with host ${hostPlayerName}`);
    return room;
  }

  /**
   * Join an existing room by room code
   */
  joinRoom(roomCode: string, playerName: string, deviceId: string): { room: GameRoom; playerId: string } | null {
    const roomId = this.roomCodes.get(roomCode);
    if (!roomId) {
      return null;
    }

    const room = this.rooms.get(roomId);
    if (!room) {
      return null;
    }

    // Check if room is full
    if (room.gameState.players.length >= room.maxPlayers) {
      return null;
    }

    // Check if device is already in the room
    const existingPlayer = room.gameState.players.find(p => p.deviceId === deviceId);
    if (existingPlayer) {
      // Reconnect existing player
      existingPlayer.connectedAt = Date.now();
      room.lastActivity = Date.now();
      room.gameState.updatedAt = Date.now();
      return { room, playerId: existingPlayer.id };
    }

    const newPlayer: Player = {
      id: uuidv4(),
      name: playerName,
      score: 0,
      isActive: false,
      deviceId,
      connectedAt: Date.now()
    };

    room.gameState.players.push(newPlayer);
    room.lastActivity = Date.now();
    room.gameState.updatedAt = Date.now();

    // Start game if we now have 2 players
    if (room.gameState.players.length === 2) {
      room.gameState.phase = 'playing';
      room.gameState.players[0].isActive = true;
    }

    console.log(`Player ${playerName} joined room ${roomCode}`);
    return { room, playerId: newPlayer.id };
  }

  /**
   * Get room by ID
   */
  getRoom(roomId: string): GameRoom | null {
    return this.rooms.get(roomId) || null;
  }

  /**
   * Get room by code
   */
  getRoomByCode(roomCode: string): GameRoom | null {
    const roomId = this.roomCodes.get(roomCode);
    return roomId ? this.rooms.get(roomId) || null : null;
  }

  /**
   * Remove player from room
   */
  leaveRoom(roomId: string, playerId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) {
      return false;
    }

    const playerIndex = room.gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      return false;
    }

    room.gameState.players.splice(playerIndex, 1);
    room.lastActivity = Date.now();
    room.gameState.updatedAt = Date.now();

    // If room is empty, clean it up
    if (room.gameState.players.length === 0) {
      this.rooms.delete(roomId);
      this.roomCodes.delete(room.code);
      console.log(`Deleted empty room ${room.code}`);
    } else {
      // Reset game if only one player left
      room.gameState.phase = 'waiting';
      room.gameState.players[0].isActive = true;
      room.gameState.currentPlayerIndex = 0;
      room.gameState.leadingPlayerIndex = null;
      room.gameState.establishedNumber = null;
      room.gameState.lastRoll = null;
      room.gameState.lastRollResult = null;
      room.gameState.winner = null;
    }

    return true;
  }

  /**
   * Process a dice roll for a room
   */
  rollDice(roomId: string, playerId: string): { room: GameRoom; roll: DiceRoll; result: RollResult } | null {
    const room = this.rooms.get(roomId);
    if (!room || room.gameState.phase !== 'playing') {
      return null;
    }

    const currentPlayer = room.gameState.players[room.gameState.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.id !== playerId) {
      return null;
    }

    // Generate dice roll
    const die1 = Math.floor(Math.random() * 6) + 1 as 1 | 2 | 3 | 4 | 5 | 6;
    const die2 = Math.floor(Math.random() * 6) + 1 as 1 | 2 | 3 | 4 | 5 | 6;
    const roll: DiceRoll = { die1, die2, total: die1 + die2 };

    // Determine result (simplified game logic)
    const result = this.determineRollResult(roll, room.gameState.establishedNumber);

    // Update game state
    room.gameState.lastRoll = roll;
    room.gameState.lastRollResult = result;
    room.gameState.updatedAt = Date.now();
    room.lastActivity = Date.now();

    // Apply game logic
    this.applyRollResult(room, result, roll);

    console.log(`Player ${currentPlayer.name} rolled ${roll.die1},${roll.die2} = ${roll.total} (${result})`);
    return { room, roll, result };
  }

  /**
   * Determine roll result based on game rules
   */
  private determineRollResult(roll: DiceRoll, establishedNumber: number | null): RollResult {
    const { total } = roll;

    if (establishedNumber === null) {
      if (total === 7 || total === 11) return 'point';
      if (total === 2 || total === 3 || total === 12) return 'crap_out';
      return 'establish_number';
    } else {
      if (total === establishedNumber) return 'made_number';
      if (total === 7) return 'seven_out';
      return 'continue_rolling';
    }
  }

  /**
   * Apply roll result to game state
   */
  private applyRollResult(room: GameRoom, result: RollResult, roll: DiceRoll): void {
    const gameState = room.gameState;
    const currentPlayerIndex = gameState.currentPlayerIndex;
    const currentPlayer = gameState.players[currentPlayerIndex];

    // Handle scoring
    if (result === 'point' || result === 'made_number') {
      if (gameState.leadingPlayerIndex === null) {
        currentPlayer.score += 1;
        gameState.leadingPlayerIndex = currentPlayerIndex;
      } else if (gameState.leadingPlayerIndex === currentPlayerIndex) {
        currentPlayer.score += 1;
      } else {
        const leadingPlayer = gameState.players[gameState.leadingPlayerIndex];
        leadingPlayer.score = Math.max(0, leadingPlayer.score - 1);
        if (leadingPlayer.score === 0) {
          gameState.leadingPlayerIndex = currentPlayerIndex;
          currentPlayer.score += 1;
        }
      }
    }

    // Handle established number
    if (result === 'establish_number' && gameState.establishedNumber === null) {
      gameState.establishedNumber = roll.total;
    } else if (result === 'point' || result === 'made_number' || result === 'seven_out') {
      gameState.establishedNumber = null;
    }

    // Handle turn changes
    if (result === 'crap_out' || result === 'seven_out') {
      gameState.players[currentPlayerIndex].isActive = false;
      gameState.currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
      gameState.players[gameState.currentPlayerIndex].isActive = true;
    }

    // Check for winner
    const winner = gameState.players.find(p => p.score >= gameState.targetScore);
    if (winner) {
      gameState.winner = winner;
      gameState.phase = 'finished';
      gameState.players.forEach(p => p.isActive = false);
    }
  }

  /**
   * Clean up old rooms
   */
  cleanupOldRooms(timeoutMinutes: number = 60): number {
    const cutoff = Date.now() - (timeoutMinutes * 60 * 1000);
    let cleaned = 0;

    for (const [roomId, room] of this.rooms.entries()) {
      if (room.lastActivity < cutoff) {
        this.rooms.delete(roomId);
        this.roomCodes.delete(room.code);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`Cleaned up ${cleaned} old rooms`);
    }

    return cleaned;
  }

  /**
   * Get stats
   */
  getStats() {
    return {
      totalRooms: this.rooms.size,
      activeRooms: Array.from(this.rooms.values()).filter(r => r.gameState.phase === 'playing').length,
      totalPlayers: Array.from(this.rooms.values()).reduce((sum, r) => sum + r.gameState.players.length, 0)
    };
  }
}

export const gameService = new GameService();
