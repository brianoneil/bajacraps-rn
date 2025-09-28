import { DiceFace, DiceRoll, GameState, Player, RollResult } from '../types/game';

/**
 * Generate a random dice roll
 */
export function rollDice(): DiceRoll {
  const die1 = (Math.floor(Math.random() * 6) + 1) as DiceFace;
  const die2 = (Math.floor(Math.random() * 6) + 1) as DiceFace;
  return {
    die1,
    die2,
    total: die1 + die2,
  };
}

/**
 * Determine the result of a dice roll based on game rules
 */
export function determineRollResult(
  roll: DiceRoll,
  establishedNumber: number | null
): RollResult {
  const { total } = roll;

  console.log('🎯 determineRollResult called:', {
    roll: roll,
    establishedNumber: establishedNumber,
    total: total
  });

  if (establishedNumber === null) {
    // No established number
    if (total === 7 || total === 11) {
      console.log('🎯 Result: POINT (7 or 11 with no established number)');
      return 'point';
    } else if (total === 2 || total === 3 || total === 12) {
      console.log('🎯 Result: CRAP_OUT (2, 3, or 12 with no established number)');
      return 'crap_out';
    } else {
      console.log('🎯 Result: ESTABLISH_NUMBER (other number with no established number)');
      return 'establish_number';
    }
  } else {
    // There is an established number
    if (total === establishedNumber) {
      console.log('🎯 Result: MADE_NUMBER (rolled the established number)');
      return 'made_number';
    } else if (total === 7) {
      console.log('🎯 Result: SEVEN_OUT (rolled 7 with established number)');
      return 'seven_out';
    } else {
      // Continue rolling - no result change
      console.log('🎯 Result: CONTINUE_ROLLING (other number, keep rolling)');
      return 'continue_rolling'; // Keep rolling with established number
    }
  }
}

/**
 * Calculate score changes based on roll result
 */
export function calculateScoreChange(
  result: RollResult,
  currentPlayer: Player,
  leadingPlayerIndex: number | null,
  currentPlayerIndex: number,
  players: [Player, Player]
): { scoreChange: number; newLeadingPlayerIndex: number | null } {
  console.log('💰 calculateScoreChange called:', {
    result,
    currentPlayer: { name: currentPlayer.name, score: currentPlayer.score },
    leadingPlayerIndex,
    currentPlayerIndex,
    allPlayers: players.map(p => ({ name: p.name, score: p.score }))
  });

  let scoreChange = 0;
  let newLeadingPlayerIndex = leadingPlayerIndex;

  if (result === 'point' || result === 'made_number') {
    if (leadingPlayerIndex === null) {
      // No leading player, current player takes the lead
      console.log('💰 No leading player, current player takes lead');
      scoreChange = 1;
      newLeadingPlayerIndex = currentPlayerIndex;
    } else if (leadingPlayerIndex === currentPlayerIndex) {
      // Leading player scores, add to their score
      console.log('💰 Leading player scores, adding point');
      scoreChange = 1;
    } else {
      // Non-leading player scores, subtract from leading player's score
      console.log('💰 Non-leading player scores, subtracting from leader');
      scoreChange = -1;
      // Check if leading player's score would go to 0 or below
      const leadingPlayer = players[leadingPlayerIndex];
      console.log('💰 Checking leadership change:', {
        leadingPlayerScore: leadingPlayer.score,
        wouldBeZero: leadingPlayer.score <= 1
      });
      if (leadingPlayer.score <= 1) {
        // Leading player will have 0 points, current player becomes leading
        console.log('💰 Leadership changing to current player');
        newLeadingPlayerIndex = currentPlayerIndex;
      }
    }
  }

  const result_obj = { scoreChange, newLeadingPlayerIndex };
  console.log('💰 calculateScoreChange result:', result_obj);
  return result_obj;
}

/**
 * Update player scores based on the roll result
 */
export function updateScores(
  players: [Player, Player],
  currentPlayerIndex: 0 | 1,
  scoreChange: number,
  leadingPlayerIndex: number | null
): [Player, Player] {
  console.log('📊 updateScores called:', {
    players: players.map(p => ({ name: p.name, score: p.score })),
    currentPlayerIndex,
    scoreChange,
    leadingPlayerIndex
  });

  const newPlayers = [...players] as [Player, Player];

  if (scoreChange !== 0) {
    if (leadingPlayerIndex === null) {
      // No leading player, current player gets the point and becomes leading
      console.log('📊 No leading player case - updating current player');
      const oldScore = newPlayers[currentPlayerIndex].score;
      newPlayers[currentPlayerIndex] = {
        ...newPlayers[currentPlayerIndex],
        score: Math.max(0, newPlayers[currentPlayerIndex].score + scoreChange),
      };
      console.log('📊 Score updated:', {
        player: newPlayers[currentPlayerIndex].name,
        oldScore,
        newScore: newPlayers[currentPlayerIndex].score
      });
    } else if (leadingPlayerIndex === currentPlayerIndex) {
      // Current player is leading, add to their score
      console.log('📊 Leading player case - updating current player');
      const oldScore = newPlayers[currentPlayerIndex].score;
      newPlayers[currentPlayerIndex] = {
        ...newPlayers[currentPlayerIndex],
        score: Math.max(0, newPlayers[currentPlayerIndex].score + scoreChange),
      };
      console.log('📊 Score updated:', {
        player: newPlayers[currentPlayerIndex].name,
        oldScore,
        newScore: newPlayers[currentPlayerIndex].score
      });
    } else {
      // Non-leading player scores, subtract from leading player's score
      console.log('📊 Non-leading player case - updating leading player');
      const oldScore = newPlayers[leadingPlayerIndex].score;
      newPlayers[leadingPlayerIndex] = {
        ...newPlayers[leadingPlayerIndex],
        score: Math.max(0, newPlayers[leadingPlayerIndex].score + scoreChange),
      };
      console.log('📊 Score updated:', {
        player: newPlayers[leadingPlayerIndex].name,
        oldScore,
        newScore: newPlayers[leadingPlayerIndex].score
      });
    }
  } else {
    console.log('📊 No score change needed');
  }

  console.log('📊 updateScores result:', newPlayers.map(p => ({ name: p.name, score: p.score })));
  return newPlayers;
}

/**
 * Determine if the game should end
 */
export function checkGameEnd(
  players: [Player, Player],
  targetScore: number
): Player | null {
  const winner = players.find(player => player.score >= targetScore);
  return winner || null;
}

/**
 * Determine if turn should change based on roll result
 */
export function shouldChangeTurn(result: RollResult): boolean {
  return result === 'crap_out' || result === 'seven_out';
}

/**
 * Get the next player index
 */
export function getNextPlayerIndex(currentIndex: 0 | 1): 0 | 1 {
  return currentIndex === 0 ? 1 : 0;
}

/**
 * Create initial game state
 */
export function createInitialGameState(
  playerNames: [string, string],
  targetScore: number = 11
): GameState {
  return {
    phase: 'setup',
    players: [
      { id: 'player1', name: playerNames[0], score: 0, isActive: true },
      { id: 'player2', name: playerNames[1], score: 0, isActive: false },
    ],
    currentPlayerIndex: 0,
    leadingPlayerIndex: null,
    establishedNumber: null,
    targetScore,
    lastRoll: null,
    lastRollResult: null,
    winner: null,
    gameHistory: [],
  };
}
