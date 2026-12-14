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
import { PointDisplay } from '../components/game/PointDisplay';
import { AnimatedGlow } from '../components/ui/AnimatedGlow';
import { GlassCard } from '../components/ui/GlassCard';
import { GradientBackground } from '../components/ui/GradientBackground';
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
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

        <View style={styles.content}>
        {/* Enhanced Header */}
        <View style={styles.header}>
          <AnimatedGlow color="gold" intensity={0.4}>
            <GlassCard glow={true} glowColor="gold">
              <View style={styles.titleContainer}>
                <Text style={styles.title}>🎲 Baja Craps</Text>
                {gameState.phase === 'setup' && (
                  <Text style={styles.subtitle}>Target: {gameState.targetScore} pts</Text>
                )}
              </View>
            </GlassCard>
          </AnimatedGlow>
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
            <GlassCard>
              <View style={styles.statusBar}>
                <Text style={styles.currentPlayerText}>
                  {gameState.players[gameState.currentPlayerIndex].name}'s Turn
                </Text>
              </View>
            </GlassCard>
          )}
        </View>

        {/* Point Display */}
        <PointDisplay 
          point={gameState.establishedNumber} 
          isVisible={gameState.phase === 'playing' && gameState.establishedNumber !== null} 
        />

        {/* Dice Section - Enhanced */}
        <AnimatedGlow color="gold" intensity={0.3}>
          <GlassCard glow={true} glowColor="gold">
            <View style={styles.diceSection}>
              <View style={styles.diceContainer}>
                <AnimatedDice
                  roll={isRolling ? null : gameState.lastRoll}
                  isRolling={isRolling}
                  size={diceSize}
                  onValuesSet={handleDiceValuesSet}
                />
              </View>

              {/* Roll total with enhanced styling */}
              <View style={styles.rollTotalContainer}>
                <Text style={styles.rollTotal}>
                  {displayedDiceValues && showTotal
                    ? `Total: ${displayedDiceValues.die1 + displayedDiceValues.die2}`
                    : ' '
                  }
                </Text>
              </View>
            </View>
          </GlassCard>
        </AnimatedGlow>

        {/* Game Controls - Always visible */}
        <View style={styles.controlsSection}>
          <GameControls />
        </View>

        {/* Setup Instructions - Fixed space */}
        <View style={styles.setupHintContainer}>
          {gameState.phase === 'setup' && (
            <GlassCard>
              <Text style={styles.setupHint}>
                Tap player names to edit • Go to Settings to change target score
              </Text>
            </GlassCard>
          )}
        </View>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: Spacing.sm,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  titleContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.accent,
    fontSize: Typography.base,
    textAlign: 'center',
    marginTop: Spacing.xs,
    fontWeight: Typography.semibold,
  },
  playersSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  vsContainer: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.sm,
    ...Shadows.sm,
    borderWidth: 2,
    borderColor: Colors.accentDark,
  },
  vsText: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  statusBarContainer: {
    minHeight: 40, // Fixed height to prevent jumping
    justifyContent: 'center',
    marginVertical: Spacing.xs,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  currentPlayerText: {
    color: Colors.accent,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
  diceSection: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  diceContainer: {
    backgroundColor: Colors.diceWhite,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  rollTotalContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    ...Shadows.sm,
  },
  rollTotal: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    textAlign: 'center',
    minHeight: 24,
    fontFamily: Typography.monospace,
  },
  controlsSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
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
