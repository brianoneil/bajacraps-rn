import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Colors } from '../../constants/design';

interface AnimatedGlowProps {
  children: React.ReactNode;
  color?: 'blue' | 'gold' | 'pink';
  intensity?: number;
  duration?: number;
}

export function AnimatedGlow({ 
  children, 
  color = 'blue', 
  intensity = 0.6,
  duration = 2000 
}: AnimatedGlowProps) {
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: duration,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: duration,
          useNativeDriver: false,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [glowAnim, duration]);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [intensity * 0.3, intensity],
  });

  const glowStyle = getGlowStyle(color, glowOpacity);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.glow, glowStyle]} />
      {children}
    </View>
  );
}

function getGlowStyle(color: 'blue' | 'gold' | 'pink', opacity: Animated.AnimatedAddition) {
  const baseGlow = {
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 15,
    elevation: 0,
  };

  switch (color) {
    case 'gold':
      return {
        ...baseGlow,
        shadowColor: Colors.gold,
        shadowOpacity: opacity,
      };
    case 'pink':
      return {
        ...baseGlow,
        shadowColor: Colors.secondary,
        shadowOpacity: opacity,
      };
    default:
      return {
        ...baseGlow,
        shadowColor: Colors.accent,
        shadowOpacity: opacity,
      };
  }
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
});


