// src/components/FocusStackPanel.tsx
// Configuration and progress UI for automated focus stacking

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FocusStackSettings } from '../store/useStore';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

interface FocusStackPanelProps {
  settings: FocusStackSettings;
  onUpdate: (updates: Partial<FocusStackSettings>) => void;
  onStartCapture: () => void;
  isCapturing: boolean;
  captureProgress: { current: number; total: number } | null;
}

export function FocusStackPanel({
  settings,
  onUpdate,
  onStartCapture,
  isCapturing,
  captureProgress,
}: FocusStackPanelProps) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="layers" size={18} color={Colors.accent} />
        <Text style={styles.title}>Focus Stacking</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>PRO</Text>
        </View>
      </View>

      <Text style={styles.description}>
        Captures multiple shots at different focus distances. Combine them in post
        for edge-to-edge sharpness on your miniature.
      </Text>

      {/* Slice count */}
      <View style={styles.row}>
        <Text style={styles.label}>Slices</Text>
        <View style={styles.stepper}>
          <TouchableOpacity
            onPress={() => onUpdate({ sliceCount: Math.max(3, settings.sliceCount - 1) })}
            style={styles.stepBtn}
            disabled={isCapturing}
          >
            <Ionicons name="remove" size={16} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.stepValue}>{settings.sliceCount}</Text>
          <TouchableOpacity
            onPress={() => onUpdate({ sliceCount: Math.min(15, settings.sliceCount + 1) })}
            style={styles.stepBtn}
            disabled={isCapturing}
          >
            <Ionicons name="add" size={16} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Focus range */}
      <View style={styles.row}>
        <Text style={styles.label}>Range</Text>
        <View style={styles.rangeRow}>
          <View style={styles.rangeInput}>
            <Text style={styles.rangeLabel}>Near</Text>
            <TouchableOpacity
              onPress={() => onUpdate({ startDistance: Math.max(0, +(settings.startDistance - 0.05).toFixed(2)) })}
              disabled={isCapturing}
            >
              <Ionicons name="remove-circle-outline" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
            <Text style={styles.rangeValue}>{settings.startDistance.toFixed(2)}</Text>
            <TouchableOpacity
              onPress={() => onUpdate({ startDistance: Math.min(settings.endDistance - 0.05, +(settings.startDistance + 0.05).toFixed(2)) })}
              disabled={isCapturing}
            >
              <Ionicons name="add-circle-outline" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          <Ionicons name="arrow-forward" size={14} color={Colors.textMuted} />

          <View style={styles.rangeInput}>
            <Text style={styles.rangeLabel}>Far</Text>
            <TouchableOpacity
              onPress={() => onUpdate({ endDistance: Math.max(settings.startDistance + 0.05, +(settings.endDistance - 0.05).toFixed(2)) })}
              disabled={isCapturing}
            >
              <Ionicons name="remove-circle-outline" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
            <Text style={styles.rangeValue}>{settings.endDistance.toFixed(2)}</Text>
            <TouchableOpacity
              onPress={() => onUpdate({ endDistance: Math.min(1, +(settings.endDistance + 0.05).toFixed(2)) })}
              disabled={isCapturing}
            >
              <Ionicons name="add-circle-outline" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Focus distance visualization */}
      <View style={styles.vizContainer}>
        <View style={styles.vizTrack}>
          {/* Active range highlight */}
          <View
            style={[
              styles.vizRange,
              {
                left: `${settings.startDistance * 100}%`,
                width: `${(settings.endDistance - settings.startDistance) * 100}%`,
              },
            ]}
          />
          {/* Slice markers */}
          {Array.from({ length: settings.sliceCount }).map((_, i) => {
            const pos =
              settings.startDistance +
              (i / (settings.sliceCount - 1)) * (settings.endDistance - settings.startDistance);
            const isCaptured = captureProgress && i < captureProgress.current;
            return (
              <View
                key={i}
                style={[
                  styles.vizDot,
                  { left: `${pos * 100}%` },
                  isCaptured && styles.vizDotCaptured,
                  captureProgress && i === captureProgress.current && styles.vizDotActive,
                ]}
              />
            );
          })}
        </View>
        <View style={styles.vizLabels}>
          <Text style={styles.vizLabel}>MACRO</Text>
          <Text style={styles.vizLabel}>∞</Text>
        </View>
      </View>

      {/* Settle delay */}
      <View style={styles.row}>
        <Text style={styles.label}>Settle delay</Text>
        <View style={styles.delayRow}>
          {[200, 400, 600, 800].map((ms) => (
            <TouchableOpacity
              key={ms}
              onPress={() => onUpdate({ settleDelayMs: ms })}
              style={[
                styles.delayChip,
                settings.settleDelayMs === ms && styles.delayChipActive,
              ]}
              disabled={isCapturing}
            >
              <Text
                style={[
                  styles.delayChipText,
                  settings.settleDelayMs === ms && styles.delayChipTextActive,
                ]}
              >
                {ms}ms
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Capture button */}
      {isCapturing ? (
        <View style={styles.progressContainer}>
          <ActivityIndicator color={Colors.accent} size="small" />
          <Text style={styles.progressText}>
            Capturing slice {captureProgress?.current ?? 0 + 1} of {captureProgress?.total ?? settings.sliceCount}...
          </Text>
          <Text style={styles.progressHint}>Hold phone steady!</Text>
        </View>
      ) : (
        <TouchableOpacity onPress={onStartCapture} style={styles.captureBtn} activeOpacity={0.8}>
          <Ionicons name="layers" size={18} color="#000" />
          <Text style={styles.captureBtnText}>
            Capture {settings.sliceCount} Focus Slices
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(20, 20, 20, 0.95)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  badge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#000',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  row: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    alignSelf: 'flex-start',
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLighter,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepValue: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.accent,
    minWidth: 30,
    textAlign: 'center',
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  rangeInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
  },
  rangeLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontWeight: '600',
    flex: 1,
  },
  rangeValue: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 36,
    textAlign: 'center',
  },

  // Visualization
  vizContainer: {
    gap: 4,
  },
  vizTrack: {
    height: 20,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    overflow: 'visible',
    justifyContent: 'center',
  },
  vizRange: {
    position: 'absolute',
    height: '100%',
    backgroundColor: Colors.accentDim,
    borderRadius: 10,
  },
  vizDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.textMuted,
    top: 6,
    marginLeft: -4,
  },
  vizDotCaptured: {
    backgroundColor: Colors.green,
  },
  vizDotActive: {
    backgroundColor: Colors.accent,
    width: 12,
    height: 12,
    borderRadius: 6,
    top: 4,
    marginLeft: -6,
  },
  vizLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vizLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  delayRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  delayChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
  },
  delayChipActive: {
    backgroundColor: Colors.accentDim,
  },
  delayChipText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  delayChipTextActive: {
    color: Colors.accent,
  },

  captureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
  },
  captureBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: '#000',
  },
  progressContainer: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  progressText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.accent,
  },
  progressHint: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
});
