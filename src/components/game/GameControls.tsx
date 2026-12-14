import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import {
    Colors,
    Spacing,
    Typography
} from '../../constants/design';
import { useGame } from '../../contexts/GameContext';
import { AnimatedGlow } from '../ui/AnimatedGlow';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';

interface GameControlsProps {
  // No props needed - component manages its own state
}

export function GameControls() {
  const { gameState, rollDice, resetGame, isRolling } = useGame();

  const handleRollDice = () => {
    // Always call rollDice - it handles starting the game if in setup phase
    rollDice();
  };

  const handleResetGame = () => {
    Alert.alert(
      'Reset Game',
      'Are you sure you want to reset the game? All progress will be lost.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: resetGame,
        },
      ]
    );
  };

  const getRollButtonTitle = () => {
    if (gameState.phase === 'setup') {
      return 'Start Game';
    }
    if (gameState.phase === 'finished') {
      return 'Game Over';
    }
    if (isRolling) {
      return 'Rolling...';
    }
    return 'Roll Dice';
  };

  const canRoll = gameState.phase === 'playing' || gameState.phase === 'setup';
  const isGameFinished = gameState.phase === 'finished';

  return (
    <AnimatedGlow color="gold" intensity={0.3}>
      <GlassCard glow={true} glowColor="gold">
        <View style={styles.container}>
          {/* Fixed height message area - always present */}
          <View style={styles.messageArea}>
            {isGameFinished && gameState.winner ? (
              <AnimatedGlow color="gold" intensity={0.6}>
                <GlassCard glow={true} glowColor="gold">
                  <View style={styles.winnerContainer}>
                    <Text style={styles.winnerLabel}>🎉 {gameState.winner.name} Wins! 🎉</Text>
                  </View>
                </GlassCard>
              </AnimatedGlow>
            ) : (
              <GlassCard>
                <Text style={styles.lastRollResult}>
                  {(() => {
                    const shouldShowMessage = gameState.lastRollResult && gameState.lastRoll && !isRolling;
                    console.log('🎮 GameControls message display logic:', {
                      lastRollResult: gameState.lastRollResult,
                      lastRoll: gameState.lastRoll,
                      isRolling: isRolling,
                      shouldShowMessage: shouldShowMessage
                    });

                    return shouldShowMessage && gameState.lastRollResult
                      ? formatRollResult(gameState.lastRollResult)
                      : ' ';
                  })()}
                </Text>
              </GlassCard>
            )}
          </View>

          {/* Control buttons */}
          <View style={styles.buttonsContainer}>
            <Button
              title={getRollButtonTitle()}
              onPress={handleRollDice}
              disabled={!canRoll || isRolling}
              loading={isRolling}
              variant="primary"
              size="lg"
              style={styles.rollButton}
            />

            {/* Fixed space for reset button */}
            <View style={styles.resetButtonSpace}>
              {gameState.phase !== 'setup' && (
                <Button
                  title="Reset"
                  onPress={handleResetGame}
                  variant="outline"
                  size="sm"
                  style={styles.resetButton}
                />
              )}
            </View>
          </View>
        </View>
      </GlassCard>
    </AnimatedGlow>
  );
}

function formatRollResult(result: string): string {
  console.log('🎮 formatRollResult called with:', result);

  let message: string;
  switch (result) {
    case 'point':
      message = 'Point scored!';
      break;
    case 'crap_out':
      message = 'Crapped out';
      break;
    case 'establish_number':
      message = 'Point established';
      break;
    case 'made_number':
      message = 'Point made!';
      break;
    case 'seven_out':
      message = 'Sevened out';
      break;
    case 'continue_rolling':
      message = ''; // No message for continue rolling
      break;
    default:
      message = result;
      break;
  }

  console.log('🎮 formatRollResult returning:', message);
  return message;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  messageArea: {
    minHeight: 40, // Fixed height to prevent jumping
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  lastRollResult: {
    color: Colors.accent,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'center',
    minHeight: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  winnerContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  winnerLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40, // Fixed height for button area
  },
  rollButton: {
    minWidth: 160, // Increased to accommodate "Start Game" and "Roll Dice" without jumping
  },
  resetButtonSpace: {
    minWidth: 80, // Reserve space for reset button
    alignItems: 'center',
  },
  resetButton: {
    minWidth: 80,
  },
});
