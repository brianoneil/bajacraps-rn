import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { BorderRadius, Colors, Shadows } from '../../constants/design';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glow?: boolean;
  glowColor?: 'gold' | 'warm' | 'blue' | 'pink';
}

export function GlassCard({
  children,
  style,
  glow = false,
  glowColor = 'gold',
}: GlassCardProps) {
  const glowStyle = glow ? getGlowStyle(glowColor) : {};

  return (
    <View style={[styles.container, glowStyle, style]}>
      {children}
    </View>
  );
}

function getGlowStyle(color: 'gold' | 'warm' | 'blue' | 'pink') {
  switch (color) {
    case 'gold':
      return Shadows.glowGold;
    case 'warm':
      return Shadows.glowWarm;
    default:
      return Shadows.glowGold;
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: Colors.glassBorder,
  },
});


