import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
    BorderRadius,
    Colors,
    Shadows,
    Spacing,
    Typography
} from '../../constants/design';
import { Player } from '../../types/game';
import { AnimatedGlow } from '../ui/AnimatedGlow';
import { GlassCard } from '../ui/GlassCard';

interface PlayerCardProps {
  player: Player;
  isLeading: boolean;
  isActive: boolean;
  canEditName: boolean;
  onNameChange?: (name: string) => void;
  compact?: boolean;
}

export function PlayerCard({
  player,
  isLeading,
  isActive,
  canEditName,
  onNameChange,
  compact = false
}: PlayerCardProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [tempName, setTempName] = React.useState(player.name);

  const handleNameSubmit = () => {
    if (tempName.trim()) {
      onNameChange?.(tempName.trim());
    } else {
      setTempName(player.name);
    }
    setIsEditing(false);
  };

  const handleNameCancel = () => {
    setTempName(player.name);
    setIsEditing(false);
  };

  React.useEffect(() => {
    setTempName(player.name);
  }, [player.name]);

  // Log score changes for debugging
  React.useEffect(() => {
    console.log(`👤 PlayerCard ${player.name} score updated:`, {
      score: player.score,
      isLeading: isLeading,
      isActive: isActive
    });
  }, [player.score, player.name, isLeading, isActive]);

  const glowColor = isLeading ? 'gold' : isActive ? 'warm' : 'gold';
  
  return (
    <AnimatedGlow color={glowColor} intensity={isActive || isLeading ? 0.4 : 0.2}>
      <GlassCard glow={isActive || isLeading} glowColor={glowColor}>
        <View style={[
          compact ? styles.compactContainer : styles.container,
          isActive && (compact ? styles.compactActiveContainer : styles.activeContainer),
          isLeading && (compact ? styles.compactLeadingContainer : styles.leadingContainer),
        ]}>
      {/* Compact badges */}
      {compact && (isLeading || isActive) && (
        <View style={styles.compactBadges}>
          {isLeading && <Text style={styles.compactBadgeText}>👑</Text>}
          {isActive && <Text style={styles.compactBadgeText}>▶</Text>}
        </View>
      )}

      {/* Full size badges */}
      {!compact && isLeading && (
        <View style={styles.leadingBadge}>
          <Text style={styles.leadingText}>LEADING</Text>
        </View>
      )}

      {!compact && isActive && (
        <View style={styles.activeBadge}>
          <Text style={styles.activeText}>YOUR TURN</Text>
        </View>
      )}

      {/* Player name */}
      <View style={compact ? styles.compactNameContainer : styles.nameContainer}>
        {isEditing ? (
          <View style={styles.nameEditContainer}>
            <TextInput
              style={[styles.nameInput, compact && styles.compactNameInput]}
              value={tempName}
              onChangeText={setTempName}
              onSubmitEditing={handleNameSubmit}
              onBlur={handleNameCancel}
              autoFocus
              maxLength={20}
              placeholder="Enter name"
              placeholderTextColor={Colors.textMuted}
            />
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => canEditName && setIsEditing(true)}
            disabled={!canEditName}
            style={styles.nameButton}
          >
            <Text style={[
              compact ? styles.compactPlayerName : styles.playerName,
              isActive && styles.activePlayerName,
            ]}>
              {player.name}
            </Text>
            {canEditName && !compact && (
              <Text style={styles.editHint}>Tap to edit</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Score display */}
      <View style={compact ? styles.compactScoreContainer : styles.scoreContainer}>
        {!compact && <Text style={styles.scoreLabel}>Score</Text>}
        <Text style={[
          compact ? styles.compactScore : styles.score,
          isActive && styles.activeScore,
          isLeading && styles.leadingScore,
        ]}>
          {player.score}
        </Text>
      </View>
    </View>
      </GlassCard>
    </AnimatedGlow>
  );
}

const styles = StyleSheet.create({
  container: {
    minWidth: 150,
    alignItems: 'center',
    position: 'relative',
  },
  compactContainer: {
    padding: Spacing.sm,
    alignItems: 'center',
    position: 'relative',
    flex: 1,
    maxWidth: 120,
  },
  activeContainer: {
    // Glassmorphism handled by parent components
  },
  compactActiveContainer: {
    // Glassmorphism handled by parent components
  },
  leadingContainer: {
    // Glassmorphism handled by parent components
  },
  compactLeadingContainer: {
    // Glassmorphism handled by parent components
  },
  leadingBadge: {
    position: 'absolute',
    top: -8,
    left: -8,
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    ...Shadows.sm,
  },
  leadingText: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  activeBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    ...Shadows.sm,
  },
  activeText: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  compactBadges: {
    position: 'absolute',
    top: -6,
    right: -6,
    flexDirection: 'row',
    gap: 2,
  },
  compactBadgeText: {
    fontSize: 12,
  },
  nameContainer: {
    marginBottom: Spacing.md,
    minHeight: 60,
    justifyContent: 'center',
  },
  compactNameContainer: {
    marginBottom: 2,
    minHeight: 24,
    justifyContent: 'center',
  },
  nameEditContainer: {
    width: '100%',
  },
  nameInput: {
    backgroundColor: Colors.background,
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  compactNameInput: {
    fontSize: Typography.sm,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 4,
  },
  nameButton: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  playerName: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    textAlign: 'center',
    marginBottom: 2,
  },
  compactPlayerName: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    textAlign: 'center',
    marginBottom: 2,
  },
  activePlayerName: {
    color: Colors.accent,
  },
  editHint: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    fontStyle: 'italic',
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  compactScoreContainer: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    marginBottom: 4,
  },
  score: {
    color: Colors.textPrimary,
    fontSize: Typography['4xl'],
    fontWeight: Typography.bold,
    fontFamily: Typography.monospace,
  },
  compactScore: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.bold,
    fontFamily: Typography.monospace,
  },
  activeScore: {
    color: Colors.accent,
  },
  leadingScore: {
    color: Colors.gold,
  },
});
