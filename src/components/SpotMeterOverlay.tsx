// src/components/SpotMeterOverlay.tsx
// Visual indicator for spot metering zone

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { SpotMeterMode } from '../store/useStore';
import { Colors, FontSize } from '../utils/theme';

interface SpotMeterOverlayProps {
  mode: SpotMeterMode;
  width: number;
  height: number;
  /** Tap coordinates (normalized 0-1) when mode is 'tap' */
  tapPoint?: { x: number; y: number } | null;
}

export function SpotMeterOverlay({ mode, width, height, tapPoint }: SpotMeterOverlayProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (mode !== 'off') {
      // Pulse animation for the metering square
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    } else {
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start();
    }
  }, [mode]);

  if (mode === 'off' || !width || !height) return null;

  // 5% of the smaller dimension = the metering square
  const meterSize = Math.min(width, height) * 0.05;
  // Minimum visible size
  const displaySize = Math.max(meterSize, 30);

  let cx: number, cy: number;

  if (mode === 'tap' && tapPoint) {
    cx = tapPoint.x * width;
    cy = tapPoint.y * height;
  } else {
    // Center mode
    cx = width / 2;
    cy = height / 2;
  }

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}
      pointerEvents="none"
    >
      {/* Metering square */}
      <Animated.View
        style={[
          styles.meterSquare,
          {
            width: displaySize,
            height: displaySize,
            left: cx - displaySize / 2,
            top: cy - displaySize / 2,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />

      {/* Corner brackets for the metering zone */}
      <View style={[styles.bracket, styles.bracketTL, { left: cx - displaySize / 2 - 2, top: cy - displaySize / 2 - 2 }]} />
      <View style={[styles.bracket, styles.bracketTR, { left: cx + displaySize / 2 - 8, top: cy - displaySize / 2 - 2 }]} />
      <View style={[styles.bracket, styles.bracketBL, { left: cx - displaySize / 2 - 2, top: cy + displaySize / 2 - 8 }]} />
      <View style={[styles.bracket, styles.bracketBR, { left: cx + displaySize / 2 - 8, top: cy + displaySize / 2 - 8 }]} />

      {/* Label */}
      <View style={[styles.label, { left: cx - 30, top: cy - displaySize / 2 - 22 }]}>
        <Text style={styles.labelText}>SPOT</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  meterSquare: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: Colors.accent,
    backgroundColor: 'transparent',
  },
  bracket: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderColor: Colors.accent,
  },
  bracketTL: {
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  bracketTR: {
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bracketBL: {
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bracketBR: {
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 140, 26, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 3,
    width: 60,
    alignItems: 'center',
  },
  labelText: {
    color: '#000',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
