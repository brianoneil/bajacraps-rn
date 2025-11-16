import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
    BorderRadius,
    Colors,
    Shadows,
    Spacing,
    Typography
} from '../../constants/design';
import { AnimatedGlow } from '../ui/AnimatedGlow';
import { GlassCard } from '../ui/GlassCard';
import { DiceFace } from './DiceFace';

interface PointDisplayProps {
  point: number | null;
  isVisible: boolean;
}

export function PointDisplay({ point, isVisible }: PointDisplayProps) {
  if (!isVisible || point === null) {
    return <View style={styles.hiddenContainer} />;
  }

  return (
    <AnimatedGlow color="gold" intensity={0.5}>
      <GlassCard glow={true} glowColor="gold">
        <View style={styles.container}>
          <View style={styles.pointSection}>
            <Text style={styles.pointLabel}>POINT</Text>
            <View style={styles.pointValueContainer}>
              <Text style={styles.pointValue}>{point}</Text>
            </View>
          </View>
          
          <View style={styles.diceSection}>
            <Text style={styles.diceLabel}>Roll to make:</Text>
            <View style={styles.diceContainer}>
              <DiceFace value={point as any} size="sm" />
            </View>
          </View>
        </View>
      </GlassCard>
    </AnimatedGlow>
  );
}

const styles = StyleSheet.create({
  hiddenContainer: {
    height: 0,
    opacity: 0,
  },
  container: {
    padding: Spacing.sm,
    marginVertical: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pointSection: {
    alignItems: 'center',
    flex: 1,
  },
  pointLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  pointValueContainer: {
    backgroundColor: Colors.gold,
    borderRadius: BorderRadius.full,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.glowGold,
  },
  pointValue: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    fontFamily: Typography.monospace,
  },
  diceSection: {
    alignItems: 'center',
    flex: 1,
  },
  diceLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    marginBottom: Spacing.xs,
  },
  diceContainer: {
    backgroundColor: Colors.diceWhite,
    borderRadius: BorderRadius.md,
    padding: Spacing.xs,
    ...Shadows.sm,
  },
});
