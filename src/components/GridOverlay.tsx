// src/components/GridOverlay.tsx
// Composition guide overlays rendered with React Native SVG-like views

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GridOverlayType } from '../store/useStore';
import { Colors } from '../utils/theme';

interface GridOverlayProps {
  type: GridOverlayType;
  width: number;
  height: number;
}

export function GridOverlay({ type, width, height }: GridOverlayProps) {
  if (type === 'none' || !width || !height) return null;

  switch (type) {
    case 'ruleOfThirds':
      return <RuleOfThirds width={width} height={height} />;
    case 'centerCross':
      return <CenterCross width={width} height={height} />;
    case 'goldenRatio':
      return <GoldenRatio width={width} height={height} />;
    case 'diagonal':
      return <DiagonalGuide width={width} height={height} />;
    default:
      return null;
  }
}

function RuleOfThirds({ width, height }: { width: number; height: number }) {
  const third_w = width / 3;
  const third_h = height / 3;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Vertical lines */}
      <View style={[styles.line, { left: third_w, width: 0.5, height }]} />
      <View style={[styles.line, { left: third_w * 2, width: 0.5, height }]} />
      {/* Horizontal lines */}
      <View style={[styles.line, { top: third_h, height: 0.5, width }]} />
      <View style={[styles.line, { top: third_h * 2, height: 0.5, width }]} />
      {/* Intersection dots */}
      {[1, 2].map((col) =>
        [1, 2].map((row) => (
          <View
            key={`dot-${col}-${row}`}
            style={[
              styles.dot,
              {
                left: third_w * col - 3,
                top: third_h * row - 3,
              },
            ]}
          />
        ))
      )}
    </View>
  );
}

function CenterCross({ width, height }: { width: number; height: number }) {
  const cx = width / 2;
  const cy = height / 2;
  const crossSize = 40;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Horizontal */}
      <View
        style={[
          styles.line,
          {
            left: cx - crossSize,
            top: cy,
            width: crossSize * 2,
            height: 1,
          },
        ]}
      />
      {/* Vertical */}
      <View
        style={[
          styles.line,
          {
            left: cx,
            top: cy - crossSize,
            width: 1,
            height: crossSize * 2,
          },
        ]}
      />
      {/* Inner circle */}
      <View
        style={[
          styles.circle,
          {
            left: cx - 20,
            top: cy - 20,
            width: 40,
            height: 40,
            borderRadius: 20,
          },
        ]}
      />
      {/* Outer circle */}
      <View
        style={[
          styles.circle,
          {
            left: cx - 60,
            top: cy - 60,
            width: 120,
            height: 120,
            borderRadius: 60,
            borderColor: 'rgba(255,255,255,0.2)',
          },
        ]}
      />
    </View>
  );
}

function GoldenRatio({ width, height }: { width: number; height: number }) {
  const phi = 1.618;
  const x1 = width / phi;
  const x2 = width - width / phi;
  const y1 = height / phi;
  const y2 = height - height / phi;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.line, { left: x1, width: 0.5, height }]} />
      <View style={[styles.line, { left: x2, width: 0.5, height }]} />
      <View style={[styles.line, { top: y1, height: 0.5, width }]} />
      <View style={[styles.line, { top: y2, height: 0.5, width }]} />
      {/* Intersection dots */}
      <View style={[styles.dotAccent, { left: x1 - 3, top: y1 - 3 }]} />
      <View style={[styles.dotAccent, { left: x2 - 3, top: y1 - 3 }]} />
      <View style={[styles.dotAccent, { left: x1 - 3, top: y2 - 3 }]} />
      <View style={[styles.dotAccent, { left: x2 - 3, top: y2 - 3 }]} />
    </View>
  );
}

function DiagonalGuide({ width, height }: { width: number; height: number }) {
  // We approximate diagonals with a rotated thin view
  const diagonalLength = Math.sqrt(width * width + height * height);
  const angle = Math.atan2(height, width) * (180 / Math.PI);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Top-left to bottom-right */}
      <View
        style={[
          styles.line,
          {
            width: diagonalLength,
            height: 0.5,
            top: height / 2,
            left: width / 2 - diagonalLength / 2,
            transform: [{ rotate: `${angle}deg` }],
          },
        ]}
      />
      {/* Top-right to bottom-left */}
      <View
        style={[
          styles.line,
          {
            width: diagonalLength,
            height: 0.5,
            top: height / 2,
            left: width / 2 - diagonalLength / 2,
            transform: [{ rotate: `-${angle}deg` }],
          },
        ]}
      />
      {/* Center dot */}
      <View
        style={[
          styles.dotAccent,
          {
            left: width / 2 - 4,
            top: height / 2 - 4,
            width: 8,
            height: 8,
            borderRadius: 4,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    backgroundColor: Colors.gridLine,
  },
  dot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.gridDot,
  },
  dotAccent: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
    opacity: 0.6,
  },
  circle: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: Colors.accentMuted,
    backgroundColor: 'transparent',
  },
});
