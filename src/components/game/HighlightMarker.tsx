import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '../../constants/design';

interface HighlightMarkerProps {
  size?: number;
}

export function HighlightMarker({ size = 20 }: HighlightMarkerProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]} />
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ef4444', // Red color to stand out
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
});

