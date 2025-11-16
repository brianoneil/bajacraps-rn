import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BorderRadius, Colors, Layout, Shadows } from '../../constants/design';
import { DiceFace as DiceFaceType } from '../../types/game';

interface DiceFaceProps {
  value: DiceFaceType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function DiceFace({ value, size = 'lg' }: DiceFaceProps) {
  const diceSize = Layout.diceSize[size];
  const dotSize = diceSize * 0.15;
  const dotSpacing = diceSize * 0.25;

  const renderDots = () => {
    const dots = [];
    const positions = getDotPositions(value, diceSize, dotSize, dotSpacing);
    
    positions.forEach((position, index) => (
      dots.push(
        <View
          key={index}
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              left: position.x,
              top: position.y,
            },
          ]}
        />
      )
    ));

    return dots;
  };

  return (
    <View
      style={[
        styles.dice,
        {
          width: diceSize,
          height: diceSize,
        },
      ]}
    >
      {renderDots()}
    </View>
  );
}

function getDotPositions(
  value: DiceFaceType,
  diceSize: number,
  dotSize: number,
  spacing: number
): { x: number; y: number }[] {
  const center = (diceSize - dotSize) / 2;
  const quarter = spacing;
  const threeQuarter = diceSize - spacing - dotSize;

  switch (value) {
    case 1:
      return [{ x: center, y: center }];
    
    case 2:
      return [
        { x: quarter, y: quarter },
        { x: threeQuarter, y: threeQuarter },
      ];
    
    case 3:
      return [
        { x: quarter, y: quarter },
        { x: center, y: center },
        { x: threeQuarter, y: threeQuarter },
      ];
    
    case 4:
      return [
        { x: quarter, y: quarter },
        { x: threeQuarter, y: quarter },
        { x: quarter, y: threeQuarter },
        { x: threeQuarter, y: threeQuarter },
      ];
    
    case 5:
      return [
        { x: quarter, y: quarter },
        { x: threeQuarter, y: quarter },
        { x: center, y: center },
        { x: quarter, y: threeQuarter },
        { x: threeQuarter, y: threeQuarter },
      ];
    
    case 6:
      return [
        { x: quarter, y: quarter },
        { x: threeQuarter, y: quarter },
        { x: quarter, y: center },
        { x: threeQuarter, y: center },
        { x: quarter, y: threeQuarter },
        { x: threeQuarter, y: threeQuarter },
      ];
    
    default:
      return [];
  }
}

const styles = StyleSheet.create({
  dice: {
    backgroundColor: Colors.diceWhite,
    borderRadius: BorderRadius.lg,
    ...Shadows.xl,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.accent,
    // Add subtle gradient effect
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  dot: {
    backgroundColor: Colors.diceDots,
    position: 'absolute',
    ...Shadows.md,
    borderRadius: 2,
  },
});
