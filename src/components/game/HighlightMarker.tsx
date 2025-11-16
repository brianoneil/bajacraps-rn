import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '../../constants/design';

interface HighlightMarkerProps {
  size?: number;
}

export function HighlightMarker({ size = 40 }: HighlightMarkerProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[styles.innerRing, { width: size - 8, height: size - 8, borderRadius: (size - 8) / 2 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: Colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  innerRing: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.gold,
  },
});

