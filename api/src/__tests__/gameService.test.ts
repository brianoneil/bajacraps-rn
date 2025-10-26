import { gameService } from '../services/gameService';

describe('GameService', () => {
  beforeEach(() => {
    // Clear any existing rooms before each test
    gameService.cleanupOldRooms(0);
  });

  describe('createRoom', () => {
    test('should create a new room with valid parameters', () => {
      const room = gameService.createRoom('Player 1', 'device-123', 5);
      
      expect(room.id).toBeDefined();
      expect(room.code).toMatch(/^\d{6}$/); // 6-digit code
      expect(room.gameState.players).toHaveLength(1);
      expect(room.gameState.players[0].name).toBe('Player 1');
      expect(room.gameState.players[0].deviceId).toBe('device-123');
      expect(room.gameState.targetScore).toBe(5);
      expect(room.gameState.phase).toBe('waiting');
    });

    test('should generate unique room codes', () => {
      const room1 = gameService.createRoom('Player 1', 'device-1', 5);
      const room2 = gameService.createRoom('Player 2', 'device-2', 5);
      
      expect(room1.code).not.toBe(room2.code);
    });
  });

  describe('joinRoom', () => {
    test('should allow second player to join room', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      const result = gameService.joinRoom(room.code, 'Player 2', 'device-2');
      
      expect(result).not.toBeNull();
      expect(result!.room.gameState.players).toHaveLength(2);
      expect(result!.room.gameState.players[1].name).toBe('Player 2');
      expect(result!.room.gameState.phase).toBe('playing'); // Should start game
    });

    test('should not allow joining non-existent room', () => {
      const result = gameService.joinRoom('999999', 'Player 2', 'device-2');
      expect(result).toBeNull();
    });

    test('should not allow third player to join full room', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      gameService.joinRoom(room.code, 'Player 2', 'device-2');
      
      const result = gameService.joinRoom(room.code, 'Player 3', 'device-3');
      expect(result).toBeNull();
    });

    test('should reconnect existing player', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      const result1 = gameService.joinRoom(room.code, 'Player 2', 'device-2');
      const result2 = gameService.joinRoom(room.code, 'Player 2', 'device-2');
      
      expect(result1!.playerId).toBe(result2!.playerId);
      expect(result2!.room.gameState.players).toHaveLength(2);
    });
  });

  describe('rollDice', () => {
    test('should allow current player to roll dice', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      gameService.joinRoom(room.code, 'Player 2', 'device-2');
      
      const currentPlayer = room.gameState.players[room.gameState.currentPlayerIndex];
      const result = gameService.rollDice(room.id, currentPlayer.id);
      
      expect(result).not.toBeNull();
      expect(result!.roll.die1).toBeGreaterThanOrEqual(1);
      expect(result!.roll.die1).toBeLessThanOrEqual(6);
      expect(result!.roll.die2).toBeGreaterThanOrEqual(1);
      expect(result!.roll.die2).toBeLessThanOrEqual(6);
      expect(result!.roll.total).toBe(result!.roll.die1 + result!.roll.die2);
    });

    test('should not allow non-current player to roll dice', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      const joinResult = gameService.joinRoom(room.code, 'Player 2', 'device-2');
      
      const nonCurrentPlayer = room.gameState.players[1 - room.gameState.currentPlayerIndex];
      const result = gameService.rollDice(room.id, nonCurrentPlayer.id);
      
      expect(result).toBeNull();
    });

    test('should not allow rolling in non-playing game', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      // Don't add second player, so game stays in 'waiting' phase
      
      const result = gameService.rollDice(room.id, room.gameState.players[0].id);
      expect(result).toBeNull();
    });
  });

  describe('leaveRoom', () => {
    test('should remove player from room', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      const joinResult = gameService.joinRoom(room.code, 'Player 2', 'device-2');
      
      const success = gameService.leaveRoom(room.id, joinResult!.playerId);
      expect(success).toBe(true);
      
      const updatedRoom = gameService.getRoom(room.id);
      expect(updatedRoom!.gameState.players).toHaveLength(1);
      expect(updatedRoom!.gameState.phase).toBe('waiting');
    });

    test('should delete room when last player leaves', () => {
      const room = gameService.createRoom('Player 1', 'device-1', 5);
      
      const success = gameService.leaveRoom(room.id, room.gameState.players[0].id);
      expect(success).toBe(true);
      
      const deletedRoom = gameService.getRoom(room.id);
      expect(deletedRoom).toBeNull();
    });
  });

  describe('getStats', () => {
    test('should return correct statistics', () => {
      const room1 = gameService.createRoom('Player 1', 'device-1', 5);
      const room2 = gameService.createRoom('Player 2', 'device-2', 5);
      gameService.joinRoom(room2.code, 'Player 3', 'device-3');
      
      const stats = gameService.getStats();
      expect(stats.totalRooms).toBe(2);
      expect(stats.activeRooms).toBe(1); // Only room2 is playing
      expect(stats.totalPlayers).toBe(3);
    });
  });
});
