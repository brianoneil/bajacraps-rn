import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { BorderRadius, Colors, Shadows } from '../../constants/design';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glow?: boolean;
  glowColor?: 'blue' | 'gold' | 'pink';
}

export function GlassCard({ 
  children, 
  style, 
  glow = false, 
  glowColor = 'blue' 
}: GlassCardProps) {
  const glowStyle = glow ? getGlowStyle(glowColor) : {};
  
  return (
    <View style={[styles.container, glowStyle, style]}>
      {children}
    </View>
  );
}

function getGlowStyle(color: 'blue' | 'gold' | 'pink') {
  switch (color) {
    case 'gold':
      return Shadows.glowGold;
    case 'pink':
      return Shadows.glowPink;
    default:
      return Shadows.glow;
  }
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceGlass,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    ...Shadows.glass,
    backdropFilter: 'blur(10px)',
  },
});


