// src/components/UI.tsx
// Reusable UI components

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

// ─── Control Pill Button ────────────────────────────────────────

interface ControlPillProps {
  icon: keyof typeof Ionicons.glyphMap;
  label?: string;
  isActive?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

export function ControlPill({ icon, label, isActive, onPress, style }: ControlPillProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.pill,
        isActive && styles.pillActive,
        style,
      ]}
      activeOpacity={0.7}
    >
      <Ionicons
        name={icon}
        size={14}
        color={isActive ? Colors.accent : Colors.textPrimary}
      />
      {label ? (
        <Text
          style={[
            styles.pillLabel,
            isActive && styles.pillLabelActive,
          ]}
        >
          {label}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

// ─── Icon Button ────────────────────────────────────────────────

interface IconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  size?: number;
  color?: string;
  onPress: () => void;
  style?: ViewStyle;
}

export function IconButton({ icon, size = 24, color = Colors.white, onPress, style }: IconButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.7}>
      <Ionicons name={icon} size={size} color={color} />
    </TouchableOpacity>
  );
}

// ─── Tag Chip ───────────────────────────────────────────────────

interface TagChipProps {
  label: string;
  isSelected?: boolean;
  onPress?: () => void;
  small?: boolean;
}

export function TagChip({ label, isSelected, onPress, small }: TagChipProps) {
  const Component = onPress ? TouchableOpacity : View;
  return (
    <Component
      onPress={onPress}
      style={[
        styles.tag,
        isSelected && styles.tagSelected,
        small && styles.tagSmall,
      ]}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.tagText,
          isSelected && styles.tagTextSelected,
          small && styles.tagTextSmall,
        ]}
      >
        {label}
      </Text>
    </Component>
  );
}

// ─── Section Header ─────────────────────────────────────────────

interface SectionHeaderProps {
  title: string;
  style?: ViewStyle;
}

export function SectionHeader({ title, style }: SectionHeaderProps) {
  return (
    <Text style={[styles.sectionHeader, style]}>{title}</Text>
  );
}

// ─── Capture Button ─────────────────────────────────────────────

interface CaptureButtonProps {
  onPress: () => void;
  isCapturing?: boolean;
  hasTimer?: boolean;
}

export function CaptureButton({ onPress, isCapturing, hasTimer }: CaptureButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isCapturing}
      activeOpacity={0.8}
      style={styles.captureOuter}
    >
      <View style={[styles.captureInner, isCapturing && styles.captureInnerActive]}>
        {hasTimer && (
          <Ionicons name="timer-outline" size={12} color="rgba(0,0,0,0.3)" />
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── Empty State ────────────────────────────────────────────────

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <View style={styles.emptyState}>
      <Ionicons name={icon} size={60} color={Colors.accentMuted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
    gap: 4,
  },
  pillActive: {
    backgroundColor: Colors.accentDim,
  },
  pillLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  pillLabelActive: {
    color: Colors.accent,
  },

  tag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.accentDim,
  },
  tagSelected: {
    backgroundColor: Colors.accent,
  },
  tagSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.accent,
  },
  tagTextSelected: {
    color: Colors.white,
  },
  tagTextSmall: {
    fontSize: FontSize.xs,
  },

  sectionHeader: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },

  captureOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInner: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInnerActive: {
    backgroundColor: '#ddd',
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
