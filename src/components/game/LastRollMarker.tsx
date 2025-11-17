import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../../constants/design';

interface LastRollMarkerProps {
  size?: number;
}

export function LastRollMarker({ size = 24 }: LastRollMarkerProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text
        style={[styles.text, { fontSize: size * 0.28 }]}
        allowFontScaling={false}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        LAST
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFD700', // Gold/Yellow
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  text: {
    color: Colors.background,
    fontWeight: '900',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
});

