import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '../../constants/design';

interface GradientBackgroundProps {
  children: React.ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  return (
    <View style={styles.container}>
      {/* Animated gradient background */}
      <View style={styles.gradient1} />
      <View style={styles.gradient2} />
      <View style={styles.gradient3} />
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    position: 'relative',
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
  gradient1: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: Colors.primary,
    opacity: 0.1,
    transform: [{ rotate: '15deg' }],
  },
  gradient2: {
    position: 'absolute',
    top: '20%',
    right: 0,
    width: '60%',
    height: '50%',
    backgroundColor: Colors.secondary,
    opacity: 0.08,
    transform: [{ rotate: '-10deg' }],
  },
  gradient3: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
    backgroundColor: Colors.accent,
    opacity: 0.05,
    transform: [{ rotate: '5deg' }],
  },
});


