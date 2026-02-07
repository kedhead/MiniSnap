// src/screens/SettingsScreen.tsx
// App preferences and configuration

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore, GridOverlayType, TimerSeconds } from '../store/useStore';
import { GAME_SYSTEMS } from '../data/gameSystems';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

const GRID_LABELS: Record<GridOverlayType, string> = {
  none: 'None',
  ruleOfThirds: 'Rule of Thirds',
  centerCross: 'Center Cross',
  goldenRatio: 'Golden Ratio',
  diagonal: 'Diagonal',
};

const TIMER_LABELS: Record<TimerSeconds, string> = {
  0: 'Off',
  2: '2 seconds',
  5: '5 seconds',
  10: '10 seconds',
};

export default function SettingsScreen() {
  const { settings, updateSettings } = useStore();

  const cycleGrid = () => {
    const grids: GridOverlayType[] = ['none', 'ruleOfThirds', 'centerCross', 'goldenRatio', 'diagonal'];
    const idx = grids.indexOf(settings.defaultGridOverlay);
    updateSettings({ defaultGridOverlay: grids[(idx + 1) % grids.length] });
  };

  const cycleTimer = () => {
    const timers: TimerSeconds[] = [0, 2, 5, 10];
    const idx = timers.indexOf(settings.defaultTimerSeconds);
    updateSettings({ defaultTimerSeconds: timers[(idx + 1) % timers.length] });
  };

  const cycleGameSystem = () => {
    const systems = GAME_SYSTEMS.filter((s) => s !== 'All');
    const idx = systems.indexOf(settings.defaultGameSystem as any);
    updateSettings({
      defaultGameSystem: systems[(idx + 1) % systems.length] as string,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Logo */}
      <View style={styles.logo}>
        <Ionicons name="scan-outline" size={44} color={Colors.accent} />
        <Text style={styles.logoTitle}>MiniSnap</Text>
        <Text style={styles.logoSub}>Miniature Photography Studio</Text>
      </View>

      {/* Camera Defaults */}
      <Text style={styles.sectionTitle}>Camera Defaults</Text>
      <View style={styles.card}>
        <SettingRow
          icon="grid-outline"
          label="Default Grid"
          value={GRID_LABELS[settings.defaultGridOverlay]}
          onPress={cycleGrid}
        />
        <Divider />
        <SettingRow
          icon="timer-outline"
          label="Default Timer"
          value={TIMER_LABELS[settings.defaultTimerSeconds]}
          onPress={cycleTimer}
        />
        <Divider />
        <SettingToggle
          icon="image-outline"
          label="Max Resolution Capture"
          value={settings.highResCapture}
          onToggle={(v) => updateSettings({ highResCapture: v })}
        />
        <Divider />
        <SettingToggle
          icon="radio-button-on-outline"
          label="Haptic Feedback"
          value={settings.hapticFeedback}
          onToggle={(v) => updateSettings({ hapticFeedback: v })}
        />
      </View>

      {/* Gallery Defaults */}
      <Text style={styles.sectionTitle}>Gallery Defaults</Text>
      <View style={styles.card}>
        <SettingRow
          icon="dice-outline"
          label="Default Game System"
          value={settings.defaultGameSystem}
          onPress={cycleGameSystem}
        />
        <Divider />
        <SettingToggle
          icon="download-outline"
          label="Auto-Save to Photo Library"
          value={settings.autoSaveToLibrary}
          onToggle={(v) => updateSettings({ autoSaveToLibrary: v })}
        />
      </View>

      {/* About */}
      <Text style={styles.sectionTitle}>About</Text>
      <View style={styles.card}>
        <SettingRow icon="information-circle-outline" label="Version" value="1.0.0" />
        <Divider />
        <SettingRow icon="logo-react" label="Built with" value="React Native + Expo" />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Built for the miniature painting community</Text>
        <Text style={[styles.footerText, { color: Colors.accent }]}>
          🎨 Paint more. Photograph better.
        </Text>
      </View>
    </ScrollView>
  );
}

// ─── Sub-components ──────────────────────────────────────────────

function SettingRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  const Row = onPress ? TouchableOpacity : View;
  return (
    <Row onPress={onPress} style={styles.row} activeOpacity={0.7}>
      <Ionicons name={icon} size={18} color={Colors.textSecondary} style={{ width: 26 }} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
      {onPress && <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />}
    </Row>
  );
}

function SettingToggle({
  icon,
  label,
  value,
  onToggle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={Colors.textSecondary} style={{ width: 26 }} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: Colors.surfaceLighter, true: Colors.accentDim }}
        thumbColor={value ? Colors.accent : Colors.textMuted}
      />
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  logo: {
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: Spacing.xl,
  },
  logoTitle: {
    fontSize: FontSize.title,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  logoSub: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  rowLabel: {
    flex: 1,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
  },
  rowValue: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.surfaceLighter,
    marginLeft: 56,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xxxl,
    gap: Spacing.xs,
  },
  footerText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
