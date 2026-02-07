// src/screens/TipsScreen.tsx
// Miniature photography tips and recommended settings

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

interface Tip {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  proTip: string;
}

const TIPS: Tip[] = [
  {
    icon: 'sunny',
    title: 'Lighting is Everything',
    description:
      'Use two light sources at 45° angles. Avoid direct overhead light which creates harsh shadows on faces and crevices. Daylight-balanced LED panels are the gold standard.',
    proTip:
      'A simple setup: two cheap LED desk lamps with diffusers (tissue paper works!) positioned on each side.',
  },
  {
    icon: 'hand-left-outline',
    title: 'Stabilize Your Phone',
    description:
      'At macro distances, even tiny movements create blur. Rest your phone on a book stack, use a small tripod, or prop your elbows on the table.',
    proTip:
      'Use the timer (2s or 5s) so pressing the button doesn\'t shake the camera.',
  },
  {
    icon: 'layers-outline',
    title: 'Background Matters',
    description:
      'A clean background makes your mini pop. Use a single sheet of colored paper curved behind the model. Neutral gray, dark blue, or black work well.',
    proTip:
      'Match background to contrast your model — dark backgrounds for bright models and vice versa.',
  },
  {
    icon: 'scan-outline',
    title: 'Get the Right Distance',
    description:
      'Too close and you lose depth of field. Too far and you lose detail. Start about 6-8 inches away and zoom in slightly (1.5-2x) for the sharpest results.',
    proTip:
      'Digital zoom degrades quality. If your phone has a telephoto lens (2x or 3x), use that optical zoom instead.',
  },
  {
    icon: 'eye-outline',
    title: 'Focus on the Face',
    description:
      'Viewers look at the face first. Tap to focus on the model\'s face or the most important detail. Everything else can be slightly soft.',
    proTip:
      'For vehicles and large models, focus on the front-facing detail closest to the viewer.',
  },
  {
    icon: 'color-palette-outline',
    title: 'White Balance for True Colors',
    description:
      'Auto white balance can shift your carefully painted colors. Set WB to match your light source so your Mephiston Red looks like Mephiston Red, not orange.',
    proTip:
      'Take a test shot of a white paper under your lights to verify your white balance is correct.',
  },
  {
    icon: 'sync-outline',
    title: 'Multiple Angles',
    description:
      'Capture from multiple angles: front, 3/4 view, back, and close-ups of special details. This tells the full story of your paintwork.',
    proTip:
      'The 3/4 front view (slightly above, rotated ~30°) is the most flattering angle for most miniatures.',
  },
  {
    icon: 'sparkles',
    title: 'Post-Processing',
    description:
      'A little editing goes a long way. Boost contrast slightly, sharpen the image, and crop tight. Avoid heavy filters that distort your paint colors.',
    proTip:
      'Increase "Clarity" or "Structure" in your photo editor to make edge highlights pop.',
  },
];

interface SettingRec {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: string;
  detail: string;
}

const SETTINGS_RECS: SettingRec[] = [
  {
    icon: 'sunny-outline',
    title: 'Exposure',
    value: '+0.3 to +0.7 EV',
    detail: 'Slightly overexpose to show paint detail. Dark models may need +1.0.',
  },
  {
    icon: 'scan-outline',
    title: 'Focus',
    value: 'Tap Focus',
    detail:
      'Tap the face or key detail. For consistent multi-angle shots, keep the same distance.',
  },
  {
    icon: 'color-palette-outline',
    title: 'White Balance',
    value: 'Match your lights',
    detail:
      'Daylight for natural light, Tungsten for warm desk lamps, Fluorescent for LED panels.',
  },
  {
    icon: 'timer-outline',
    title: 'Timer',
    value: '2–5 seconds',
    detail: 'Always use a timer to eliminate camera shake at close range.',
  },
  {
    icon: 'grid-outline',
    title: 'Composition',
    value: 'Center Cross',
    detail:
      'Center Cross works great for single minis. Rule of Thirds for dioramas and unit shots.',
  },
];

function TipCard({ tip }: { tip: Tip }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.8}
      style={styles.tipCard}
    >
      <View style={styles.tipHeader}>
        <Ionicons name={tip.icon} size={24} color={Colors.accent} style={{ width: 32 }} />
        <Text style={styles.tipTitle}>{tip.title}</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={Colors.textMuted}
        />
      </View>

      {expanded && (
        <View style={styles.tipBody}>
          <Text style={styles.tipDesc}>{tip.description}</Text>
          <View style={styles.proTipBox}>
            <Ionicons name="star" size={12} color={Colors.accent} />
            <Text style={styles.proTipText}>Pro Tip: {tip.proTip}</Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function TipsScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="bulb" size={40} color={Colors.accent} />
        <Text style={styles.headerTitle}>Mini Photography Tips</Text>
        <Text style={styles.headerSub}>Get the best shots of your painted minis</Text>
      </View>

      {/* Tips */}
      {TIPS.map((tip, i) => (
        <TipCard key={i} tip={tip} />
      ))}

      {/* Recommended settings */}
      <View style={styles.settingsCard}>
        <Text style={styles.settingsTitle}>Recommended Camera Settings</Text>
        {SETTINGS_RECS.map((rec, i) => (
          <View key={i} style={styles.recRow}>
            <Ionicons name={rec.icon} size={18} color={Colors.accent} style={{ width: 28 }} />
            <View style={{ flex: 1 }}>
              <View style={styles.recHeader}>
                <Text style={styles.recTitle}>{rec.title}</Text>
                <Text style={styles.recValue}>{rec.value}</Text>
              </View>
              <Text style={styles.recDetail}>{rec.detail}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: 40,
    gap: Spacing.md,
  },
  header: {
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  tipCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  tipTitle: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  tipBody: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  tipDesc: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  proTipBox: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: Colors.accentDim,
    borderRadius: BorderRadius.sm,
    alignItems: 'flex-start',
  },
  proTipText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.accent,
    lineHeight: 18,
  },
  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.lg,
    marginTop: Spacing.sm,
  },
  settingsTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  recRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  recHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  recValue: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.accent,
  },
  recDetail: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
});
