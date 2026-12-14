import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { createContext, ReactNode, useContext, useEffect, useReducer } from 'react';
import {
    GameContextType,
    GameEvent,
    GameSettings,
    GameState,
    PersistedData
} from '../types/game';
import {
    calculateScoreChange,
    checkGameEnd,
    createInitialGameState,
    determineRollResult,
    getNextPlayerIndex,
    rollDice,
    shouldChangeTurn,
    updateScores,
} from '../utils/gameLogic';
import { useConnection } from './ConnectionContext';

// Storage keys
const STORAGE_KEYS = {
  PLAYER_NAMES: 'baja_craps_player_names',
  GAME_SETTINGS: 'baja_craps_game_settings',
  LAST_GAME_STATE: 'baja_craps_last_game_state',
};

// Default settings
const DEFAULT_SETTINGS: GameSettings = {
  targetScore: 11,
  playerNames: ['Player 1', 'Player 2'],
  soundEnabled: true,
  hapticEnabled: true,
  onlineName: 'Player',
};

// Action types
type GameAction =
  | { type: 'ROLL_DICE'; payload: { roll: any; result: any; event: GameEvent } }
  | { type: 'RESET_GAME' }
  | { type: 'UPDATE_PLAYER_NAME'; payload: { playerIndex: 0 | 1; name: string } }
  | { type: 'UPDATE_TARGET_SCORE'; payload: { score: number } }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<GameSettings> }
  | { type: 'LOAD_PERSISTED_DATA'; payload: PersistedData }
  | { type: 'START_GAME' };

// Game reducer
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'ROLL_DICE': {
      console.log('🔄 === GAME REDUCER: ROLL_DICE ===');
      const { roll, result, event } = action.payload;
      const currentPlayer = state.players[state.currentPlayerIndex];

      console.log('📥 Reducer Input:', {
        roll: roll,
        result: result,
        currentPlayer: { name: currentPlayer.name, score: currentPlayer.score },
        currentPlayerIndex: state.currentPlayerIndex,
        leadingPlayerIndex: state.leadingPlayerIndex,
        establishedNumber: state.establishedNumber
      });

      // Calculate score changes
      const { scoreChange, newLeadingPlayerIndex } = calculateScoreChange(
        result,
        currentPlayer,
        state.leadingPlayerIndex,
        state.currentPlayerIndex,
        state.players
      );

      console.log('💰 Score Calculation:', {
        scoreChange: scoreChange,
        oldLeadingPlayerIndex: state.leadingPlayerIndex,
        newLeadingPlayerIndex: newLeadingPlayerIndex
      });

      // Update scores
      const newPlayers = updateScores(
        state.players,
        state.currentPlayerIndex,
        scoreChange,
        state.leadingPlayerIndex
      );

      console.log('📊 Score Update:', {
        oldScores: state.players.map(p => ({ name: p.name, score: p.score })),
        newScores: newPlayers.map(p => ({ name: p.name, score: p.score }))
      });

      // Update established number
      let newEstablishedNumber = state.establishedNumber;
      if (result === 'establish_number' && state.establishedNumber === null) {
        newEstablishedNumber = roll.total;
      } else if (result === 'point' || result === 'made_number' || result === 'seven_out') {
        // Reset established number when:
        // - 'point': 7/11 with no established number (player continues)
        // - 'made_number': player made their point (player continues)
        // - 'seven_out': player sevened out (turn changes)
        newEstablishedNumber = null;
      }

      console.log('🎯 Established Number:', {
        old: state.establishedNumber,
        new: newEstablishedNumber,
        reason: result
      });

      // Check for winner
      const winner = checkGameEnd(newPlayers, state.targetScore);

      // Determine next player
      let nextPlayerIndex = state.currentPlayerIndex;
      const shouldChange = shouldChangeTurn(result);
      if (shouldChange) {
        nextPlayerIndex = getNextPlayerIndex(state.currentPlayerIndex);
      }

      console.log('👥 Turn Logic:', {
        result: result,
        shouldChangeTurn: shouldChange,
        oldPlayerIndex: state.currentPlayerIndex,
        newPlayerIndex: nextPlayerIndex
      });

      // Update active player
      const updatedPlayers = newPlayers.map((player, index) => ({
        ...player,
        isActive: index === nextPlayerIndex,
      })) as [typeof newPlayers[0], typeof newPlayers[1]];

      const newState = {
        ...state,
        players: updatedPlayers,
        currentPlayerIndex: nextPlayerIndex,
        leadingPlayerIndex: newLeadingPlayerIndex,
        establishedNumber: newEstablishedNumber,
        lastRoll: roll,
        lastRollResult: result,
        winner,
        phase: winner ? ('finished' as const) : ('playing' as const),
        gameHistory: [...state.gameHistory, event],
      };

      console.log('📤 Final State Update:', {
        lastRoll: newState.lastRoll,
        lastRollResult: newState.lastRollResult,
        currentPlayer: newState.currentPlayerIndex,
        leadingPlayer: newState.leadingPlayerIndex,
        establishedNumber: newState.establishedNumber,
        finalScores: newState.players.map(p => ({ name: p.name, score: p.score })),
        winner: newState.winner?.name || null
      });
      console.log('🔄 === GAME REDUCER: ROLL_DICE END ===\n');

      return newState;
    }

    case 'RESET_GAME': {
      return createInitialGameState(
        [state.players[0].name, state.players[1].name],
        state.targetScore
      );
    }

    case 'UPDATE_PLAYER_NAME': {
      const { playerIndex, name } = action.payload;
      const newPlayers = [...state.players] as [typeof state.players[0], typeof state.players[1]];
      newPlayers[playerIndex] = { ...newPlayers[playerIndex], name };
      return { ...state, players: newPlayers };
    }

    case 'UPDATE_TARGET_SCORE': {
      return { ...state, targetScore: action.payload.score };
    }

    case 'START_GAME': {
      return { ...state, phase: 'playing' };
    }

    case 'LOAD_PERSISTED_DATA': {
      const { playerNames } = action.payload;
      const newPlayers = [...state.players] as [typeof state.players[0], typeof state.players[1]];
      newPlayers[0] = { ...newPlayers[0], name: playerNames[0] };
      newPlayers[1] = { ...newPlayers[1], name: playerNames[1] };
      return { ...state, players: newPlayers };
    }

    default:
      return state;
  }
}

// Settings reducer
function settingsReducer(state: GameSettings, action: GameAction): GameSettings {
  switch (action.type) {
    case 'UPDATE_SETTINGS':
      return { ...state, ...action.payload };
    case 'UPDATE_PLAYER_NAME': {
      const { playerIndex, name } = action.payload;
      const newPlayerNames = [...state.playerNames] as [string, string];
      newPlayerNames[playerIndex] = name;
      return { ...state, playerNames: newPlayerNames };
    }
    case 'UPDATE_TARGET_SCORE':
      return { ...state, targetScore: action.payload.score };
    case 'LOAD_PERSISTED_DATA':
      return { ...state, ...action.payload.gameSettings };
    default:
      return state;
  }
}

// Context
const GameContext = createContext<GameContextType | undefined>(undefined);

// Provider component
interface GameProviderProps {
  children: ReactNode;
}

export function GameProvider({ children }: GameProviderProps) {
  const connection = useConnection();
  const [gameSettings, dispatchSettings] = useReducer(settingsReducer, DEFAULT_SETTINGS);
  const [gameState, dispatchGame] = useReducer(
    gameReducer,
    createInitialGameState(DEFAULT_SETTINGS.playerNames, DEFAULT_SETTINGS.targetScore)
  );
  const [isRolling, setIsRolling] = React.useState(false);
  const [settingsLoaded, setSettingsLoaded] = React.useState(false);

  // Track if we're in online mode
  const isOnlineMode = connection.connectionMode !== 'local' && connection.isConnected;
  const isMyTurn = !isOnlineMode || (
    (connection.isHost && gameState.currentPlayerIndex === 0) ||
    (!connection.isHost && gameState.currentPlayerIndex === 1)
  );

  // Load persisted data on mount
  useEffect(() => {
    const loadData = async () => {
      await loadPersistedData();
      setSettingsLoaded(true);
    };
    loadData();
  }, []);

  // Update connection online name when settings load or change
  useEffect(() => {
    if (settingsLoaded) {
      console.log('🏷️  GameContext: Setting online name from settings:', gameSettings.onlineName);
      connection.setOnlineName(gameSettings.onlineName);
    }
  }, [settingsLoaded, gameSettings.onlineName]);

  // Save data when it changes (only in local mode)
  useEffect(() => {
    if (!isOnlineMode) {
      savePersistedData();
    }
  }, [gameSettings, gameState, isOnlineMode]);

  // Track if we've already reset for this online session
  const hasResetForOnlineSession = React.useRef(false);
  const hasSetupListener = React.useRef(false);

  // Set up game state listener once when entering online mode
  useEffect(() => {
    if (!isOnlineMode) {
      hasResetForOnlineSession.current = false;
      hasSetupListener.current = false;
      return;
    }

    // Set up listener only once
    if (!hasSetupListener.current) {
      console.log('🎧 Setting up game state listener...');
      hasSetupListener.current = true;

      connection.onGameStateReceived((update: GameStateUpdate) => {
        console.log('📥 GameContext received game state update:', update);

        if (update.type === 'rolling_start') {
          // Opponent started rolling - show rolling animation
          console.log('🎲 Opponent started rolling...');
          setIsRolling(true);
        } else if (update.type === 'roll') {
          // Opponent rolled - apply their roll to our game state
          const { roll, result } = update.data;
          console.log('🎲 Processing opponent roll:', { roll, result });

          const event: GameEvent = {
            id: `${update.timestamp}-${update.playerId}`,
            timestamp: update.timestamp,
            type: 'roll',
            playerId: update.playerId,
            data: { roll, result },
          };

          console.log('📤 Dispatching ROLL_DICE to reducer with opponent data');
          dispatchGame({ type: 'ROLL_DICE', payload: { roll, result, event } });

          // Stop rolling animation after a brief delay to show the result
          setTimeout(() => {
            setIsRolling(false);
          }, 100);
        } else if (update.type === 'reset') {
          console.log('🔄 Processing game reset from opponent');
          dispatchGame({ type: 'RESET_GAME' });
        }
      });
    }

    // Reset game state when entering online mode (only once per session)
    if (!hasResetForOnlineSession.current) {
      console.log('🔄 Resetting game state for online mode');
      dispatchGame({ type: 'RESET_GAME' });
      hasResetForOnlineSession.current = true;
    }

    // Update player names when connected
    if (connection.opponentInfo) {
      const hostName = connection.isHost ? connection.myPlayerName : connection.opponentInfo.name;
      const guestName = connection.isHost ? connection.opponentInfo.name : connection.myPlayerName;

      dispatchGame({
        type: 'UPDATE_PLAYER_NAME',
        payload: { playerIndex: 0, name: hostName }
      });
      dispatchGame({
        type: 'UPDATE_PLAYER_NAME',
        payload: { playerIndex: 1, name: guestName }
      });
    }
  }, [isOnlineMode, connection.opponentInfo, connection.isHost]);

  const loadPersistedData = async () => {
    try {
      const [playerNamesData, settingsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.PLAYER_NAMES),
        AsyncStorage.getItem(STORAGE_KEYS.GAME_SETTINGS),
      ]);

      const persistedData: PersistedData = {
        playerNames: playerNamesData ? JSON.parse(playerNamesData) : DEFAULT_SETTINGS.playerNames,
        gameSettings: settingsData ? JSON.parse(settingsData) : DEFAULT_SETTINGS,
      };

      dispatchSettings({ type: 'LOAD_PERSISTED_DATA', payload: persistedData });
      dispatchGame({ type: 'LOAD_PERSISTED_DATA', payload: persistedData });
    } catch (error) {
      console.error('Error loading persisted data:', error);
    }
  };

  const savePersistedData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.PLAYER_NAMES, JSON.stringify(gameSettings.playerNames)),
        AsyncStorage.setItem(STORAGE_KEYS.GAME_SETTINGS, JSON.stringify(gameSettings)),
      ]);
    } catch (error) {
      console.error('Error saving persisted data:', error);
    }
  };

  const rollDiceAction = async () => {
    console.log('🎲 === ROLL DICE ACTION START ===');
    console.log('📊 Current Game State:', {
      phase: gameState.phase,
      currentPlayer: gameState.currentPlayerIndex,
      leadingPlayer: gameState.leadingPlayerIndex,
      establishedNumber: gameState.establishedNumber,
      scores: gameState.players.map(p => ({ name: p.name, score: p.score })),
      lastRoll: gameState.lastRoll,
      isRolling: isRolling,
      isOnlineMode: isOnlineMode,
      isMyTurn: isMyTurn
    });

    if (isRolling) {
      console.log('❌ Already rolling, ignoring request');
      return;
    }

    // In online mode, only allow rolling if it's your turn
    if (isOnlineMode && !isMyTurn) {
      console.log('❌ Not your turn in online mode');
      return;
    }

    // Don't allow rolling if game is finished (but allow if in setup)
    if (gameState.phase === 'finished') {
      console.log('❌ Game is finished, cannot roll');
      return;
    }

    // If game is in setup, start it first
    if (gameState.phase === 'setup') {
      console.log('🚀 Starting game from setup phase');
      dispatchGame({ type: 'START_GAME' });
    }

    // Haptic feedback for roll start
    if (gameSettings.hapticEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Generate the roll immediately but don't update state yet
    const roll = rollDice();
    const result = determineRollResult(roll, gameState.establishedNumber);

    console.log('🎯 Generated Roll:', {
      die1: roll.die1,
      die2: roll.die2,
      total: roll.total,
      result: result,
      establishedNumber: gameState.establishedNumber
    });

    // Start the rolling animation
    console.log('🎬 Starting animation, setting isRolling = true');
    setIsRolling(true);

    // Notify opponent that we're rolling (in online mode)
    if (isOnlineMode) {
      console.log('📡 Notifying opponent: rolling started...');
      try {
        await connection.sendGameState({
          type: 'rolling_start',
          playerId: connection.myPlayerId,
          playerName: connection.myPlayerName,
          timestamp: Date.now(),
          data: {},
        });
      } catch (error) {
        console.error('❌ Error sending rolling_start:', error);
      }
    }

    // Wait for animation to complete, then update game state
    console.log('⏳ Waiting 1500ms for animation...');
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log('✅ Animation complete, processing result...');

    // Haptic feedback based on result
    if (gameSettings.hapticEnabled) {
      switch (result) {
        case 'point':
        case 'made_number':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'crap_out':
        case 'seven_out':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'establish_number':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'continue_rolling':
          // No haptic feedback for continue rolling
          break;
      }
    }

    const event: GameEvent = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
      type: 'roll',
      playerId: gameState.players[gameState.currentPlayerIndex].id,
      data: { roll, result },
    };

    console.log('📤 Dispatching ROLL_DICE action to reducer...');
    // Update game state and stop rolling
    dispatchGame({ type: 'ROLL_DICE', payload: { roll, result, event } });

    console.log('🛑 Setting isRolling = false');
    setIsRolling(false);

    // Send roll to opponent if in online mode
    if (isOnlineMode) {
      console.log('📡 Sending roll to opponent...');
      try {
        await connection.sendGameState({
          type: 'roll',
          playerId: connection.myPlayerId,
          playerName: connection.myPlayerName,
          timestamp: Date.now(),
          data: { roll, result },
        });
        console.log('✅ Roll sent to opponent');
      } catch (error) {
        console.error('❌ Error sending roll to opponent:', error);
      }
    }

    console.log('🎲 === ROLL DICE ACTION END ===\n');
  };

  const resetGame = async () => {
    dispatchGame({ type: 'RESET_GAME' });

    // Send reset to opponent if in online mode
    if (isOnlineMode) {
      try {
        await connection.sendGameState({
          type: 'reset',
          playerId: connection.myPlayerId,
          playerName: connection.myPlayerName,
          timestamp: Date.now(),
          data: {},
        });
      } catch (error) {
        console.error('Error sending reset to opponent:', error);
      }
    }
  };

  const updatePlayerName = (playerIndex: 0 | 1, name: string) => {
    dispatchSettings({ type: 'UPDATE_PLAYER_NAME', payload: { playerIndex, name } });
    dispatchGame({ type: 'UPDATE_PLAYER_NAME', payload: { playerIndex, name } });
  };

  const updateTargetScore = (score: number) => {
    dispatchSettings({ type: 'UPDATE_TARGET_SCORE', payload: { score } });
    dispatchGame({ type: 'UPDATE_TARGET_SCORE', payload: { score } });
  };

  const updateSettings = (settings: Partial<GameSettings>) => {
    dispatchSettings({ type: 'UPDATE_SETTINGS', payload: settings });
  };

  const contextValue: GameContextType = {
    gameState,
    gameSettings,
    rollDice: rollDiceAction,
    resetGame,
    updatePlayerName,
    updateTargetScore,
    updateSettings,
    isRolling,
    isOnlineMode,
    isMyTurn,
  };

  return (
    <GameContext.Provider value={contextValue}>
      {children}
    </GameContext.Provider>
  );
}

// Hook to use the game context
export function useGame(): GameContextType {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
