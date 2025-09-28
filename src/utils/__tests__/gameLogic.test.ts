/**
 * Tests for Baja Craps game logic
 */

import { DiceRoll, Player } from '../../types/game';
import {
    calculateScoreChange,
    checkGameEnd,
    createInitialGameState,
    determineRollResult,
    getNextPlayerIndex,
    rollDice,
    shouldChangeTurn,
    updateScores,
} from '../gameLogic';

describe('Game Logic Tests', () => {
  describe('rollDice', () => {
    test('should return valid dice values', () => {
      for (let i = 0; i < 100; i++) {
        const roll = rollDice();
        expect(roll.die1).toBeGreaterThanOrEqual(1);
        expect(roll.die1).toBeLessThanOrEqual(6);
        expect(roll.die2).toBeGreaterThanOrEqual(1);
        expect(roll.die2).toBeLessThanOrEqual(6);
        expect(roll.total).toBe(roll.die1 + roll.die2);
      }
    });
  });

  describe('determineRollResult', () => {
    test('should return point for 7 or 11 with no established number', () => {
      expect(determineRollResult({ die1: 3, die2: 4, total: 7 }, null)).toBe('point');
      expect(determineRollResult({ die1: 5, die2: 6, total: 11 }, null)).toBe('point');
    });

    test('should return crap_out for 2, 3, or 12 with no established number', () => {
      expect(determineRollResult({ die1: 1, die2: 1, total: 2 }, null)).toBe('crap_out');
      expect(determineRollResult({ die1: 1, die2: 2, total: 3 }, null)).toBe('crap_out');
      expect(determineRollResult({ die1: 6, die2: 6, total: 12 }, null)).toBe('crap_out');
    });

    test('should return establish_number for other values with no established number', () => {
      expect(determineRollResult({ die1: 2, die2: 2, total: 4 }, null)).toBe('establish_number');
      expect(determineRollResult({ die1: 2, die2: 3, total: 5 }, null)).toBe('establish_number');
      expect(determineRollResult({ die1: 3, die2: 3, total: 6 }, null)).toBe('establish_number');
      expect(determineRollResult({ die1: 4, die2: 4, total: 8 }, null)).toBe('establish_number');
      expect(determineRollResult({ die1: 4, die2: 5, total: 9 }, null)).toBe('establish_number');
      expect(determineRollResult({ die1: 5, die2: 5, total: 10 }, null)).toBe('establish_number');
    });

    test('should return made_number when rolling established number', () => {
      expect(determineRollResult({ die1: 2, die2: 2, total: 4 }, 4)).toBe('made_number');
      expect(determineRollResult({ die1: 3, die2: 3, total: 6 }, 6)).toBe('made_number');
    });

    test('should return seven_out when rolling 7 with established number', () => {
      expect(determineRollResult({ die1: 3, die2: 4, total: 7 }, 4)).toBe('seven_out');
      expect(determineRollResult({ die1: 1, die2: 6, total: 7 }, 6)).toBe('seven_out');
    });

    test('should return continue_rolling when rolling other numbers with established number', () => {
      expect(determineRollResult({ die1: 2, die2: 3, total: 5 }, 4)).toBe('continue_rolling');
      expect(determineRollResult({ die1: 3, die2: 3, total: 6 }, 4)).toBe('continue_rolling');
      expect(determineRollResult({ die1: 4, die2: 4, total: 8 }, 6)).toBe('continue_rolling');
    });
  });

  describe('calculateScoreChange', () => {
    const player1: Player = { id: 'p1', name: 'Player 1', score: 5, isActive: true };
    const player2: Player = { id: 'p2', name: 'Player 2', score: 3, isActive: false };
    const players: [Player, Player] = [player1, player2];

    test('should give point to first player when no leading player', () => {
      const result = calculateScoreChange('point', player1, null, 0, players);
      expect(result.scoreChange).toBe(1);
      expect(result.newLeadingPlayerIndex).toBe(0);
    });

    test('should add point to leading player when they score', () => {
      const result = calculateScoreChange('point', player1, 0, 0, players);
      expect(result.scoreChange).toBe(1);
      expect(result.newLeadingPlayerIndex).toBe(0);
    });

    test('should subtract point from leading player when non-leading player scores', () => {
      const result = calculateScoreChange('point', player2, 0, 1, players);
      expect(result.scoreChange).toBe(-1);
      expect(result.newLeadingPlayerIndex).toBe(0); // Still leading since score > 1
    });
  });

  describe('shouldChangeTurn', () => {
    test('should change turn for crap_out and seven_out', () => {
      expect(shouldChangeTurn('crap_out')).toBe(true);
      expect(shouldChangeTurn('seven_out')).toBe(true);
    });

    test('should not change turn for other results', () => {
      expect(shouldChangeTurn('point')).toBe(false);
      expect(shouldChangeTurn('establish_number')).toBe(false);
      expect(shouldChangeTurn('made_number')).toBe(false);
    });
  });

  describe('getNextPlayerIndex', () => {
    test('should alternate between players', () => {
      expect(getNextPlayerIndex(0)).toBe(1);
      expect(getNextPlayerIndex(1)).toBe(0);
    });
  });

  describe('checkGameEnd', () => {
    test('should return winner when target score is reached', () => {
      const players: [Player, Player] = [
        { id: 'p1', name: 'Player 1', score: 11, isActive: true },
        { id: 'p2', name: 'Player 2', score: 5, isActive: false },
      ];
      const winner = checkGameEnd(players, 11);
      expect(winner).toBe(players[0]);
    });

    test('should return null when no player has reached target score', () => {
      const players: [Player, Player] = [
        { id: 'p1', name: 'Player 1', score: 10, isActive: true },
        { id: 'p2', name: 'Player 2', score: 5, isActive: false },
      ];
      const winner = checkGameEnd(players, 11);
      expect(winner).toBe(null);
    });
  });

  describe('createInitialGameState', () => {
    test('should create valid initial state', () => {
      const state = createInitialGameState(['Alice', 'Bob'], 15);
      
      expect(state.phase).toBe('setup');
      expect(state.players[0].name).toBe('Alice');
      expect(state.players[1].name).toBe('Bob');
      expect(state.players[0].score).toBe(0);
      expect(state.players[1].score).toBe(0);
      expect(state.currentPlayerIndex).toBe(0);
      expect(state.leadingPlayerIndex).toBe(null);
      expect(state.establishedNumber).toBe(null);
      expect(state.targetScore).toBe(15);
      expect(state.lastRoll).toBe(null);
      expect(state.winner).toBe(null);
      expect(state.gameHistory).toEqual([]);
    });
  });
});

// Integration test for a complete game scenario
describe('Game Integration Tests', () => {
  test('should handle a complete game flow correctly', () => {
    // Test a sequence of game actions to ensure the logic works together
    let gameState = createInitialGameState(['Alice', 'Bob'], 3);
    
    // Start game
    gameState.phase = 'playing';
    
    // Alice rolls 7 (point) - should score and continue
    let roll: DiceRoll = { die1: 3, die2: 4, total: 7 };
    let result = determineRollResult(roll, gameState.establishedNumber);
    expect(result).toBe('point');
    
    let { scoreChange, newLeadingPlayerIndex } = calculateScoreChange(
      result,
      gameState.players[0],
      gameState.leadingPlayerIndex,
      0,
      gameState.players
    );
    expect(scoreChange).toBe(1);
    expect(newLeadingPlayerIndex).toBe(0);
    
    // Update game state
    gameState.players = updateScores(gameState.players, 0, scoreChange, gameState.leadingPlayerIndex);
    gameState.leadingPlayerIndex = newLeadingPlayerIndex;
    
    expect(gameState.players[0].score).toBe(1);
    expect(gameState.leadingPlayerIndex).toBe(0);
    expect(shouldChangeTurn(result)).toBe(false); // Alice continues
    
    // Alice rolls 4 (establish number)
    roll = { die1: 2, die2: 2, total: 4 };
    result = determineRollResult(roll, null);
    expect(result).toBe('establish_number');
    gameState.establishedNumber = 4;
    
    // Alice rolls 7 (seven out) - should change turn
    roll = { die1: 3, die2: 4, total: 7 };
    result = determineRollResult(roll, gameState.establishedNumber);
    expect(result).toBe('seven_out');
    expect(shouldChangeTurn(result)).toBe(true);
    
    // Turn changes to Bob
    gameState.currentPlayerIndex = 1;
    gameState.establishedNumber = null;
    
    // This demonstrates the game logic working correctly in sequence
    expect(gameState.players[0].score).toBe(1);
    expect(gameState.players[1].score).toBe(0);
    expect(gameState.currentPlayerIndex).toBe(1);
    expect(gameState.leadingPlayerIndex).toBe(0);
  });
});
