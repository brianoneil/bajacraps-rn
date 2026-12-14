import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Animation, Spacing } from '../../constants/design';
import { DiceFace as DiceFaceType, DiceRoll } from '../../types/game';
import { DiceFace } from './DiceFace';

interface AnimatedDiceProps {
  roll: DiceRoll | null;
  isRolling: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onAnimationComplete?: () => void;
  onValuesSet?: (values: { die1: DiceFaceType; die2: DiceFaceType }) => void;
}

export function AnimatedDice({
  roll,
  isRolling,
  size = 'lg',
  onAnimationComplete,
  onValuesSet
}: AnimatedDiceProps) {
  const rotateAnim1 = useRef(new Animated.Value(0)).current;
  const rotateAnim2 = useRef(new Animated.Value(0)).current;
  const scaleAnim1 = useRef(new Animated.Value(1)).current;
  const scaleAnim2 = useRef(new Animated.Value(1)).current;
  const translateAnim1 = useRef(new Animated.Value(0)).current;
  const translateAnim2 = useRef(new Animated.Value(0)).current;

  const [displayValues, setDisplayValues] = React.useState<{
    die1: DiceFaceType;
    die2: DiceFaceType;
  }>({
    die1: 1,
    die2: 1,
  });

  const animationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    console.log('🎲 AnimatedDice useEffect triggered:', {
      isRolling: isRolling,
      roll: roll,
      currentDisplayValues: displayValues
    });

    if (isRolling) {
      console.log('🎬 Starting dice animation...');
      startRollingAnimation();
    } else {
      // Clear any running animation interval immediately when rolling stops
      if (animationIntervalRef.current) {
        console.log('🛑 Clearing animation interval');
        clearInterval(animationIntervalRef.current);
        animationIntervalRef.current = null;
      }

      if (roll) {
        // When rolling stops AND we have a roll, set the final values
        // This ensures we only set values when we have the correct roll data
        const finalValues = { die1: roll.die1, die2: roll.die2 };
        console.log('🎯 Setting final dice values:', finalValues);
        setDisplayValues(finalValues);
        console.log('📞 Calling onValuesSet callback');
        onValuesSet?.(finalValues);
      }
    }
  }, [isRolling, roll, onValuesSet]);

  const startRollingAnimation = () => {
    // Reset animations
    rotateAnim1.setValue(0);
    rotateAnim2.setValue(0);
    scaleAnim1.setValue(1);
    scaleAnim2.setValue(1);
    translateAnim1.setValue(0);
    translateAnim2.setValue(0);

    // Start rapid value changes during animation
    const intervalId = setInterval(() => {
      setDisplayValues({
        die1: (Math.floor(Math.random() * 6) + 1) as DiceFaceType,
        die2: (Math.floor(Math.random() * 6) + 1) as DiceFaceType,
      });
    }, 100);

    // Store interval reference so we can clear it if needed
    animationIntervalRef.current = intervalId;

    // Create rolling animation
    const rollingAnimation = Animated.parallel([
      // Die 1 animations
      Animated.sequence([
        Animated.timing(rotateAnim1, {
          toValue: 1,
          duration: Animation.duration.dice,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(scaleAnim1, {
          toValue: 1.2,
          duration: Animation.duration.dice / 2,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim1, {
          toValue: 1,
          duration: Animation.duration.dice / 2,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(translateAnim1, {
          toValue: -20,
          duration: Animation.duration.dice / 4,
          useNativeDriver: true,
        }),
        Animated.timing(translateAnim1, {
          toValue: 20,
          duration: Animation.duration.dice / 2,
          useNativeDriver: true,
        }),
        Animated.timing(translateAnim1, {
          toValue: 0,
          duration: Animation.duration.dice / 4,
          useNativeDriver: true,
        }),
      ]),

      // Die 2 animations (slightly offset)
      Animated.sequence([
        Animated.delay(100),
        Animated.timing(rotateAnim2, {
          toValue: 1,
          duration: Animation.duration.dice - 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(50),
        Animated.timing(scaleAnim2, {
          toValue: 1.2,
          duration: (Animation.duration.dice - 50) / 2,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim2, {
          toValue: 1,
          duration: (Animation.duration.dice - 50) / 2,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(75),
        Animated.timing(translateAnim2, {
          toValue: 20,
          duration: (Animation.duration.dice - 75) / 4,
          useNativeDriver: true,
        }),
        Animated.timing(translateAnim2, {
          toValue: -20,
          duration: (Animation.duration.dice - 75) / 2,
          useNativeDriver: true,
        }),
        Animated.timing(translateAnim2, {
          toValue: 0,
          duration: (Animation.duration.dice - 75) / 4,
          useNativeDriver: true,
        }),
      ]),
    ]);

    rollingAnimation.start(() => {
      console.log('🎬 Animation completed, clearing interval');
      clearInterval(intervalId);
      animationIntervalRef.current = null;
      // Note: Final values are set in useEffect when isRolling becomes false
      // This ensures proper timing synchronization
      onAnimationComplete?.();
    });
  };

  const rotate1 = rotateAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'],
  });

  const rotate2 = rotateAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '900deg'],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.diceContainer,
          {
            transform: [
              { rotate: rotate1 },
              { scale: scaleAnim1 },
              { translateX: translateAnim1 },
            ],
          },
        ]}
      >
        <DiceFace value={displayValues.die1} size={size} />
      </Animated.View>

      <Animated.View
        style={[
          styles.diceContainer,
          {
            transform: [
              { rotate: rotate2 },
              { scale: scaleAnim2 },
              { translateX: translateAnim2 },
            ],
          },
        ]}
      >
        <DiceFace value={displayValues.die2} size={size} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  diceContainer: {
    // Container for individual dice animations
  },
});
