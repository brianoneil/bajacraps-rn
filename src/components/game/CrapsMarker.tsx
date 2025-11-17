import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Shadows, Typography } from '../../constants/design';

interface CrapsMarkerProps {
  isOn: boolean;
  size?: number;
}

export function CrapsMarker({ isOn, size = 60 }: CrapsMarkerProps) {
  return (
    <View style={[
      styles.marker,
      { width: size, height: size, borderRadius: size / 2 },
      isOn ? styles.markerOn : styles.markerOff
    ]}>
      <Text
        style={[
          styles.markerText,
          { fontSize: size * 0.4 },
          isOn ? styles.markerTextOn : styles.markerTextOff,
          !isOn && styles.markerTextOffExtra
        ]}
        allowFontScaling={false}
      >
        {isOn ? 'ON' : 'OFF'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  marker: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    ...Shadows.lg,
  },
  markerOn: {
    backgroundColor: Colors.textPrimary,
    borderColor: '#000',
  },
  markerOff: {
    backgroundColor: '#000',
    borderColor: Colors.textPrimary,
  },
  markerText: {
    fontWeight: Typography.extrabold,
    letterSpacing: 2,
    textAlign: 'center',
  },
  markerTextOn: {
    color: '#000',
  },
  markerTextOff: {
    color: Colors.textPrimary,
  },
  markerTextOffExtra: {
    letterSpacing: 1,
    // Adjust for the extra letter in "OFF" vs "ON"
    marginLeft: -1,
  },
});

