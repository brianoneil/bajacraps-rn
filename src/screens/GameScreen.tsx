import React from 'react';
import {
    StatusBar,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedDice } from '../components/game/AnimatedDice';
import { GameControls } from '../components/game/GameControls';
import { PlayerCard } from '../components/game/PlayerCard';
import {
    BorderRadius,
    Colors,
    Shadows,
    Spacing,
    Typography
} from '../constants/design';
import { useGame } from '../contexts/GameContext';
import { getResponsiveDiceSize, shouldUseCompactLayout } from '../utils/responsive';

export function GameScreen() {
  const {
    gameState,
    updatePlayerName,
    updateTargetScore,
    isRolling
  } = useGame();

  const [showTotal, setShowTotal] = React.useState(false);
  const [displayedDiceValues, setDisplayedDiceValues] = React.useState<{die1: number, die2: number} | null>(null);

  const handlePlayerNameChange = (playerIndex: 0 | 1, name: string) => {
    updatePlayerName(playerIndex, name);
  };

  const handleDiceValuesSet = (values: {die1: number, die2: number}) => {
    console.log('🎮 GameScreen: Dice values set callback received:', values);
    console.log('🎮 GameScreen: Current game state roll:', gameState.lastRoll);
    setDisplayedDiceValues(values);
    setShowTotal(true);
    console.log('🎮 GameScreen: showTotal set to true');
  };

  // Reset showTotal when starting a new roll
  React.useEffect(() => {
    console.log('🎮 GameScreen: isRolling changed to:', isRolling);
    if (isRolling) {
      console.log('🎮 GameScreen: Resetting showTotal and displayedDiceValues');
      setShowTotal(false);
      setDisplayedDiceValues(null);
    }
  }, [isRolling]);

  const canEditNames = gameState.phase === 'setup';
  const leadingPlayerIndex = gameState.leadingPlayerIndex;
  const useCompactLayout = shouldUseCompactLayout();
  const diceSize = getResponsiveDiceSize();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.content}>
        {/* Compact Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Baja Craps</Text>
          {gameState.phase === 'setup' && (
            <Text style={styles.subtitle}>Target: {gameState.targetScore} pts</Text>
          )}
        </View>

        {/* Players Section - Horizontal Layout */}
        <View style={styles.playersSection}>
          <PlayerCard
            player={gameState.players[0]}
            isLeading={leadingPlayerIndex === 0}
            isActive={gameState.currentPlayerIndex === 0}
            canEditName={canEditNames}
            onNameChange={(name) => handlePlayerNameChange(0, name)}
            compact={true}
          />

          <View style={styles.vsContainer}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          <PlayerCard
            player={gameState.players[1]}
            isLeading={leadingPlayerIndex === 1}
            isActive={gameState.currentPlayerIndex === 1}
            canEditName={canEditNames}
            onNameChange={(name) => handlePlayerNameChange(1, name)}
            compact={true}
          />
        </View>

        {/* Game Status Bar - Fixed height */}
        <View style={styles.statusBarContainer}>
          {gameState.phase === 'playing' && (
            <View style={styles.statusBar}>
              <Text style={styles.currentPlayerText}>
                {gameState.players[gameState.currentPlayerIndex].name}'s Turn
              </Text>
              <Text style={styles.pointText}>
                {gameState.establishedNumber ? `Point: ${gameState.establishedNumber}` : ' '}
              </Text>
            </View>
          )}
        </View>

        {/* Dice Section - Responsive */}
        <View style={styles.diceSection}>
          <AnimatedDice
            roll={isRolling ? null : gameState.lastRoll}
            isRolling={isRolling}
            size={diceSize}
            onValuesSet={handleDiceValuesSet}
          />

          {/* Fixed space for roll total */}
          <Text style={styles.rollTotal}>
            {displayedDiceValues && showTotal
              ? `Total: ${displayedDiceValues.die1 + displayedDiceValues.die2}`
              : ' '
            }
          </Text>
        </View>

        {/* Game Controls - Always visible */}
        <View style={styles.controlsSection}>
          <GameControls />
        </View>

        {/* Setup Instructions - Fixed space */}
        <View style={styles.setupHintContainer}>
          {gameState.phase === 'setup' && (
            <Text style={styles.setupHint}>
              Tap player names to edit • Go to Settings to change target score
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    textAlign: 'center',
    marginTop: 2,
  },
  playersSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xs,
  },
  vsContainer: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginHorizontal: Spacing.xs,
  },
  vsText: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  statusBarContainer: {
    minHeight: 50, // Fixed height to prevent jumping
    justifyContent: 'center',
    marginVertical: Spacing.sm,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  currentPlayerText: {
    color: Colors.accent,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
  pointText: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    fontFamily: Typography.monospace,
  },
  diceSection: {
    alignItems: 'center',
    backgroundColor: Colors.tableGreen,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    marginVertical: Spacing.sm,
    ...Shadows.md,
  },
  rollTotal: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    marginTop: Spacing.sm,
    textAlign: 'center',
    minHeight: 24, // Fixed height to prevent jumping
  },
  controlsSection: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  setupHintContainer: {
    minHeight: 30, // Fixed height to prevent jumping
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  setupHint: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
