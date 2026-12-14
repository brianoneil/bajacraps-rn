import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BorderRadius, Colors, Layout } from '../../constants/design';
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
    const dots: React.ReactElement[] = [];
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
    backgroundColor: '#ffffff',
    borderRadius: BorderRadius.md,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#d1d5db',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  dot: {
    backgroundColor: '#1f2937',
    position: 'absolute',
    borderRadius: 999,
  },
});
