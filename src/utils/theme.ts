// src/utils/theme.ts
// App-wide color and spacing constants

export const Colors = {
  background: '#0a0a0a',
  surface: '#1a1a1a',
  surfaceLight: '#2a2a2a',
  surfaceLighter: '#3a3a3a',
  accent: '#FF8C1A',
  accentDim: 'rgba(255, 140, 26, 0.15)',
  accentMuted: 'rgba(255, 140, 26, 0.6)',
  white: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#999999',
  textMuted: '#666666',
  red: '#FF4444',
  green: '#44CC44',
  overlay: 'rgba(0, 0, 0, 0.6)',
  gridLine: 'rgba(255, 255, 255, 0.35)',
  gridDot: 'rgba(255, 140, 26, 0.6)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  title: 28,
  hero: 40,
} as const;

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 999,
} as const;
