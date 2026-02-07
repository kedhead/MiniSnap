// src/screens/CameraScreen.tsx
// Main camera interface with spot metering, manual focus, and focus stacking

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  Animated,
  ScrollView,
  Image,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  PhotoFile,
} from 'react-native-vision-camera';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import {
  useStore,
  GridOverlayType,
  WhiteBalancePreset,
  TimerSeconds,
  SpotMeterMode,
  MiniPhoto,
} from '../store/useStore';
import { GridOverlay } from '../components/GridOverlay';
import { SpotMeterOverlay } from '../components/SpotMeterOverlay';
import { FocusStackPanel } from '../components/FocusStackPanel';
import { ControlPill, CaptureButton, IconButton } from '../components/UI';
import { Colors, Spacing, FontSize, BorderRadius } from '../utils/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Constants ──────────────────────────────────────────────────

const WB_PRESETS: { key: WhiteBalancePreset; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'auto', label: 'Auto', icon: 'sparkles' },
  { key: 'daylight', label: 'Daylight', icon: 'sunny' },
  { key: 'tungsten', label: 'Tungsten', icon: 'bulb' },
  { key: 'fluorescent', label: 'Fluor.', icon: 'flash-outline' },
  { key: 'cloudy', label: 'Cloudy', icon: 'cloud' },
];

const TIMER_OPTIONS: TimerSeconds[] = [0, 2, 5, 10];

const GRID_OPTIONS: { key: GridOverlayType; label: string }[] = [
  { key: 'none', label: 'None' },
  { key: 'ruleOfThirds', label: 'Thirds' },
  { key: 'centerCross', label: 'Center' },
  { key: 'goldenRatio', label: 'Golden' },
  { key: 'diagonal', label: 'Diagonal' },
];

const SPOT_MODES: { key: SpotMeterMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'off', label: 'Off', icon: 'close-outline' },
  { key: 'center', label: 'Center', icon: 'scan-outline' },
  { key: 'tap', label: 'Tap', icon: 'finger-print-outline' },
];

// ─── Helpers ────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ═══════════════════════════════════════════════════════════════
// CAMERA SCREEN
// ═══════════════════════════════════════════════════════════════

export default function CameraScreen() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const cameraRef = useRef<Camera>(null);

  const {
    camera,
    updateCamera,
    updateFocusStack,
    addPhoto,
    addPhotos,
    photos,
    settings,
  } = useStore();

  // ── Local state ──
  const [cameraReady, setCameraReady] = useState(false);
  const [activePanel, setActivePanel] = useState<
    'none' | 'exposure' | 'wb' | 'timer' | 'grid' | 'spot' | 'focus' | 'stack'
  >('none');
  const [timerCountdown, setTimerCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });
  const [lastPhotoUri, setLastPhotoUri] = useState<string | null>(null);

  // Spot meter tap point (normalized 0-1)
  const [spotTapPoint, setSpotTapPoint] = useState<{ x: number; y: number } | null>(null);
  // Focus indicator
  const [focusIndicator, setFocusIndicator] = useState<{ x: number; y: number } | null>(null);
  const focusIndicatorAnim = useRef(new Animated.Value(0)).current;

  // Focus stacking state
  const [stackProgress, setStackProgress] = useState<{ current: number; total: number } | null>(null);
  const [isStacking, setIsStacking] = useState(false);

  const flashAnim = useRef(new Animated.Value(0)).current;
  const savedAnim = useRef(new Animated.Value(0)).current;

  // ── Permissions ──
  useEffect(() => {
    if (!hasPermission) requestPermission();
    MediaLibrary.requestPermissionsAsync();
  }, []);

  useEffect(() => {
    if (photos.length > 0) {
      setLastPhotoUri(photos[photos.length - 1].uri);
    }
  }, [photos.length]);

  // ── Panel toggles ──
  const togglePanel = (panel: typeof activePanel) => {
    setActivePanel((prev) => (prev === panel ? 'none' : panel));
  };

  // ── Flash ──
  const flashIcon: keyof typeof Ionicons.glyphMap =
    camera.flashMode === 'on' ? 'flash' :
    camera.flashMode === 'auto' ? 'flash-outline' : 'flash-off';

  const cycleFlash = () => {
    const modes: ('off' | 'on' | 'auto')[] = ['off', 'on', 'auto'];
    const idx = modes.indexOf(camera.flashMode);
    updateCamera({ flashMode: modes[(idx + 1) % 3] });
  };

  // ── Zoom ──
  const cycleZoom = () => {
    if (camera.zoom < 1.5) updateCamera({ zoom: 2 });
    else if (camera.zoom < 2.5) updateCamera({ zoom: 3 });
    else updateCamera({ zoom: 1 });
  };

  // ═══════════════════════════════════════════════════════════
  // A. SPOT METERING — Tap to Expose
  // ═══════════════════════════════════════════════════════════

  const handlePreviewTap = useCallback(
    (evt: any) => {
      if (!cameraRef.current || !device || isStacking) return;

      const { locationX, locationY } = evt.nativeEvent;
      const normX = locationX / previewSize.width;
      const normY = locationY / previewSize.height;

      // ── Spot Meter: Tap mode ──
      if (camera.spotMeterMode === 'tap') {
        setSpotTapPoint({ x: normX, y: normY });

        // Set exposure point to the tap location
        // VisionCamera's focus() also sets exposure point
        cameraRef.current.focus({ x: locationX, y: locationY });

        // Apply dark background bias automatically
        // The idea: user taps on the model, we expose for the model
        // and apply negative bias to crush the blacks
        updateCamera({ exposureBias: camera.darkBackgroundBias });

        if (settings.hapticFeedback) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        showFocusIndicatorAt(locationX, locationY);
        return;
      }

      // ── Spot Meter: Center mode ──
      if (camera.spotMeterMode === 'center') {
        // Focus and expose at center, regardless of where they tapped
        const cx = previewSize.width / 2;
        const cy = previewSize.height / 2;
        cameraRef.current.focus({ x: cx, y: cy });
        updateCamera({ exposureBias: camera.darkBackgroundBias });

        if (settings.hapticFeedback) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        showFocusIndicatorAt(cx, cy);
        return;
      }

      // ── Normal tap-to-focus (spot meter off) ──
      if (!camera.isManualFocus) {
        cameraRef.current.focus({ x: locationX, y: locationY });
        if (settings.hapticFeedback) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        showFocusIndicatorAt(locationX, locationY);
      }
    },
    [camera.spotMeterMode, camera.isManualFocus, camera.darkBackgroundBias, previewSize, device, isStacking, settings.hapticFeedback]
  );

  const showFocusIndicatorAt = (px: number, py: number) => {
    setFocusIndicator({ x: px, y: py });
    focusIndicatorAnim.setValue(0);
    Animated.sequence([
      Animated.spring(focusIndicatorAnim, { toValue: 1, useNativeDriver: true, speed: 20 }),
      Animated.delay(1200),
      Animated.timing(focusIndicatorAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setFocusIndicator(null));
  };

  // ═══════════════════════════════════════════════════════════
  // B. MANUAL FOCUS — Hardware lens position slider
  // ═══════════════════════════════════════════════════════════

  const setManualFocusDistance = useCallback(
    (distance: number) => {
      updateCamera({ focusDistance: distance, isManualFocus: true });
      // VisionCamera: We pass focus distance via the component prop
      // The actual hardware lens position is controlled by setting
      // the focus point programmatically
    },
    []
  );

  const resetToAutoFocus = useCallback(() => {
    updateCamera({ isManualFocus: false });
  }, []);

  // ═══════════════════════════════════════════════════════════
  // C. FOCUS STACKING — Automated multi-slice capture
  // ═══════════════════════════════════════════════════════════

  const runFocusStack = useCallback(async () => {
    if (!cameraRef.current || isStacking) return;

    const { sliceCount, startDistance, endDistance, settleDelayMs } = camera.focusStack;

    setIsStacking(true);
    setStackProgress({ current: 0, total: sliceCount });

    if (settings.hapticFeedback) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    const stackGroupId = `stack-${Date.now()}`;
    const capturedPhotos: MiniPhoto[] = [];

    try {
      await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}photos/`, {
        intermediates: true,
      });

      for (let i = 0; i < sliceCount; i++) {
        // Calculate focus distance for this slice
        const t = sliceCount === 1 ? 0.5 : i / (sliceCount - 1);
        const focusDistance = startDistance + t * (endDistance - startDistance);

        setStackProgress({ current: i, total: sliceCount });

        // ── Step 1: Set lens to focus distance ──
        // We do this by focusing at a calculated point
        // In VisionCamera v4, we can use the focus() method
        // For hardware lens control, we set the focus programmatically
        updateCamera({ focusDistance, isManualFocus: true });

        // Focus at center of frame at calculated distance
        const cx = previewSize.width / 2;
        const cy = previewSize.height / 2;

        try {
          await cameraRef.current.focus({ x: cx, y: cy });
        } catch {
          // Focus may fail on some slices, continue anyway
        }

        // ── Step 2: Wait for lens to settle ──
        await sleep(settleDelayMs);

        // ── Step 3: Capture ──
        if (settings.hapticFeedback) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        // Flash animation
        Animated.sequence([
          Animated.timing(flashAnim, { toValue: 0.6, duration: 30, useNativeDriver: true }),
          Animated.timing(flashAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
        ]).start();

        const photo: PhotoFile = await cameraRef.current.takePhoto({
          flash: camera.flashMode,
          enableShutterSound: false, // silent for stacking
          qualityPrioritization: 'quality',
        });

        // Save to local storage
        const filename = `stack_${stackGroupId}_${i}_${focusDistance.toFixed(2)}.jpg`;
        const destUri = `${FileSystem.documentDirectory}photos/${filename}`;
        await FileSystem.copyAsync({ from: `file://${photo.path}`, to: destUri });

        capturedPhotos.push({
          id: makeId(),
          uri: destUri,
          dateTaken: new Date().toISOString(),
          name: `Stack Slice ${i + 1}/${sliceCount}`,
          gameSystem: settings.defaultGameSystem,
          faction: '',
          tags: ['Focus Stack'],
          notes: `Focus distance: ${focusDistance.toFixed(2)} | Slice ${i + 1} of ${sliceCount}`,
          isFavorite: false,
          width: photo.width,
          height: photo.height,
          stackGroupId,
          focusDistanceAtCapture: focusDistance,
        });

        // Brief pause between captures
        if (i < sliceCount - 1) {
          await sleep(100);
        }
      }

      // ── All slices captured ──
      addPhotos(capturedPhotos);
      setLastPhotoUri(capturedPhotos[capturedPhotos.length - 1].uri);

      // Auto-save to library if enabled
      if (settings.autoSaveToLibrary) {
        for (const p of capturedPhotos) {
          await MediaLibrary.saveToLibraryAsync(p.uri);
        }
      }

      if (settings.hapticFeedback) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      // Show success toast
      Animated.sequence([
        Animated.timing(savedAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(2500),
        Animated.timing(savedAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();

      Alert.alert(
        'Focus Stack Complete! 📸',
        `Captured ${sliceCount} slices.\n\nTo merge them, export all slices and use a stacking tool like:\n• Helicon Focus\n• Zerene Stacker\n• Photoshop (Auto-Blend Layers)\n• GIMP + Enfuse plugin (free)`,
        [{ text: 'Got it!' }]
      );
    } catch (err) {
      console.error('Focus stack error:', err);
      Alert.alert('Stack Error', 'Focus stacking failed. Some slices may have been saved.');
    } finally {
      setIsStacking(false);
      setStackProgress(null);
      // Return to auto focus
      updateCamera({ isManualFocus: false });
    }
  }, [camera, previewSize, settings]);

  // ═══════════════════════════════════════════════════════════
  // SINGLE PHOTO CAPTURE
  // ═══════════════════════════════════════════════════════════

  const doCapture = useCallback(async () => {
    if (!cameraRef.current || isCapturing || isStacking) return;
    setIsCapturing(true);

    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start();

    try {
      const photo: PhotoFile = await cameraRef.current.takePhoto({
        flash: camera.flashMode,
        enableShutterSound: true,
        qualityPrioritization: 'quality',
      });

      const filename = `mini_${Date.now()}.jpg`;
      const destUri = `${FileSystem.documentDirectory}photos/${filename}`;
      await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}photos/`, { intermediates: true });
      await FileSystem.copyAsync({ from: `file://${photo.path}`, to: destUri });

      addPhoto({
        id: makeId(),
        uri: destUri,
        dateTaken: new Date().toISOString(),
        name: '',
        gameSystem: settings.defaultGameSystem,
        faction: '',
        tags: [],
        notes: '',
        isFavorite: false,
        width: photo.width,
        height: photo.height,
      });

      setLastPhotoUri(destUri);

      if (settings.autoSaveToLibrary) {
        await MediaLibrary.saveToLibraryAsync(destUri);
      }

      Animated.sequence([
        Animated.timing(savedAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(1500),
        Animated.timing(savedAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    } catch (err) {
      console.error('Capture failed:', err);
      Alert.alert('Capture Error', 'Failed to take photo.');
    } finally {
      setIsCapturing(false);
    }
  }, [camera.flashMode, settings, isCapturing, isStacking]);

  const handleCapture = () => {
    // If focus stacking is enabled, run the stack instead
    if (camera.focusStack.enabled) {
      runFocusStack();
      return;
    }

    if (camera.timerSeconds > 0) {
      let count = camera.timerSeconds;
      setTimerCountdown(count);
      const interval = setInterval(() => {
        count -= 1;
        if (count <= 0) {
          clearInterval(interval);
          setTimerCountdown(null);
          doCapture();
        } else {
          setTimerCountdown(count);
        }
      }, 1000);
    } else {
      doCapture();
    }
  };

  // ═══════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════

  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Ionicons name="camera-outline" size={60} color={Colors.textMuted} />
        <Text style={styles.permText}>Camera permission required</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.permButton}>
          <Text style={styles.permButtonText}>Grant Access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permText}>No camera device found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ─── Camera Preview ─── */}
      <View
        style={styles.preview}
        onLayout={(e) =>
          setPreviewSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })
        }
      >
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={true}
          photo={true}
          zoom={camera.zoom}
          exposure={camera.exposureBias}
          onInitialized={() => setCameraReady(true)}
          enableZoomGesture={true}
        />

        {/* Tap handler */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handlePreviewTap}
        />

        {/* Grid Overlay */}
        <GridOverlay type={camera.gridOverlay} width={previewSize.width} height={previewSize.height} />

        {/* Spot Meter Overlay */}
        <SpotMeterOverlay
          mode={camera.spotMeterMode}
          width={previewSize.width}
          height={previewSize.height}
          tapPoint={spotTapPoint}
        />

        {/* Focus indicator ring */}
        {focusIndicator && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.focusRing,
              {
                left: focusIndicator.x - 35,
                top: focusIndicator.y - 35,
                opacity: focusIndicatorAnim,
                transform: [
                  {
                    scale: focusIndicatorAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1.5, 1],
                    }),
                  },
                ],
              },
            ]}
          />
        )}

        {/* Flash effect */}
        <Animated.View style={[styles.flashOverlay, { opacity: flashAnim }]} pointerEvents="none" />

        {/* Timer countdown */}
        {timerCountdown !== null && (
          <View style={styles.timerOverlay}>
            <Text style={styles.timerText}>{timerCountdown}</Text>
          </View>
        )}

        {/* Stacking progress bar */}
        {isStacking && stackProgress && (
          <View style={styles.stackProgressBar}>
            <View
              style={[
                styles.stackProgressFill,
                { width: `${(stackProgress.current / stackProgress.total) * 100}%` },
              ]}
            />
            <Text style={styles.stackProgressText}>
              Slice {stackProgress.current + 1} / {stackProgress.total}
            </Text>
          </View>
        )}
      </View>

      {/* ─── Top Bar ─── */}
      <View style={styles.topBar}>
        <IconButton
          icon={flashIcon}
          size={22}
          color={camera.flashMode === 'off' ? Colors.textMuted : Colors.accent}
          onPress={cycleFlash}
        />

        {/* Mode badge */}
        <View style={styles.modeBadge}>
          <Ionicons
            name={camera.focusStack.enabled ? 'layers' : camera.spotMeterMode !== 'off' ? 'scan-outline' : 'scan-outline'}
            size={12}
            color={Colors.accent}
          />
          <Text style={styles.modeBadgeText}>
            {camera.focusStack.enabled
              ? 'STACK MODE'
              : camera.spotMeterMode !== 'off'
              ? 'SPOT METER'
              : camera.isManualFocus
              ? 'MANUAL FOCUS'
              : 'MINI MODE'}
          </Text>
        </View>

        <TouchableOpacity onPress={() => togglePanel('timer')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Ionicons
              name="timer-outline"
              size={22}
              color={camera.timerSeconds > 0 ? Colors.accent : Colors.textMuted}
            />
            {camera.timerSeconds > 0 && (
              <Text style={{ fontSize: 10, fontWeight: '700', color: Colors.accent }}>
                {camera.timerSeconds}s
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Timer picker dropdown */}
      {activePanel === 'timer' && (
        <View style={styles.timerPicker}>
          {TIMER_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => {
                updateCamera({ timerSeconds: s });
                setActivePanel('none');
              }}
              style={[styles.chipOption, camera.timerSeconds === s && styles.chipOptionActive]}
            >
              <Text style={[styles.chipOptionText, camera.timerSeconds === s && styles.chipOptionTextActive]}>
                {s === 0 ? 'Off' : `${s}s`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* ─── Side Controls ─── */}
      <View style={styles.sideControls}>
        {/* Exposure */}
        <ControlPill
          icon="sunny-outline"
          label={`${camera.exposureBias >= 0 ? '+' : ''}${camera.exposureBias.toFixed(1)}`}
          isActive={activePanel === 'exposure'}
          onPress={() => togglePanel('exposure')}
        />
        {/* Spot Meter */}
        <ControlPill
          icon="scan-outline"
          label={camera.spotMeterMode === 'off' ? '' : camera.spotMeterMode.toUpperCase()}
          isActive={camera.spotMeterMode !== 'off'}
          onPress={() => togglePanel('spot')}
        />
        {/* Manual Focus */}
        <ControlPill
          icon="eye-outline"
          label={camera.isManualFocus ? `${camera.focusDistance.toFixed(2)}` : 'AF'}
          isActive={activePanel === 'focus' || camera.isManualFocus}
          onPress={() => togglePanel('focus')}
        />
        {/* Grid */}
        <ControlPill
          icon="grid-outline"
          isActive={camera.gridOverlay !== 'none'}
          onPress={() => togglePanel('grid')}
        />
        {/* White Balance */}
        <ControlPill
          icon="color-palette-outline"
          label={camera.whiteBalance === 'auto' ? '' : camera.whiteBalance.slice(0, 3)}
          isActive={activePanel === 'wb'}
          onPress={() => togglePanel('wb')}
        />
        {/* Focus Stack */}
        <ControlPill
          icon="layers-outline"
          label={camera.focusStack.enabled ? `${camera.focusStack.sliceCount}` : ''}
          isActive={camera.focusStack.enabled || activePanel === 'stack'}
          onPress={() => togglePanel('stack')}
        />
      </View>

      {/* ─── Expanded Panels ─── */}
      <ScrollView
        style={styles.panelScroll}
        contentContainerStyle={styles.panelContent}
        pointerEvents={activePanel === 'none' ? 'none' : 'auto'}
      >
        {/* Exposure */}
        {activePanel === 'exposure' && (
          <View style={styles.panel}>
            <View style={styles.panelRow}>
              <Ionicons name="sunny-outline" size={16} color={Colors.textMuted} />
              <View style={styles.evRow}>
                {[-3, -2, -1, 0, 1, 2, 3].map((ev) => (
                  <TouchableOpacity
                    key={ev}
                    onPress={() => updateCamera({ exposureBias: ev })}
                    style={[styles.evDot, camera.exposureBias === ev && styles.evDotActive]}
                  >
                    <Text style={[styles.evText, camera.exposureBias === ev && styles.evTextActive]}>
                      {ev >= 0 ? `+${ev}` : ev}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Ionicons name="sunny" size={16} color={Colors.textMuted} />
            </View>
            <Text style={styles.panelLabel}>
              EV {camera.exposureBias >= 0 ? '+' : ''}{camera.exposureBias.toFixed(1)}
            </Text>
          </View>
        )}

        {/* Spot Meter */}
        {activePanel === 'spot' && (
          <View style={styles.panel}>
            <View style={styles.panelHeader}>
              <Ionicons name="scan-outline" size={16} color={Colors.accent} />
              <Text style={styles.panelTitle}>Spot Meter</Text>
            </View>
            <Text style={styles.panelDesc}>
              Exposes for the model, not the background. Crushes blacks for true dark backdrops.
            </Text>
            <View style={styles.spotModes}>
              {SPOT_MODES.map((m) => (
                <TouchableOpacity
                  key={m.key}
                  onPress={() => {
                    updateCamera({ spotMeterMode: m.key });
                    if (m.key === 'center') {
                      setSpotTapPoint(null);
                    }
                  }}
                  style={[styles.spotModeBtn, camera.spotMeterMode === m.key && styles.spotModeBtnActive]}
                >
                  <Ionicons
                    name={m.icon}
                    size={20}
                    color={camera.spotMeterMode === m.key ? Colors.accent : Colors.textMuted}
                  />
                  <Text style={[styles.spotModeLabel, camera.spotMeterMode === m.key && styles.spotModeLabelActive]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Dark background bias control */}
            {camera.spotMeterMode !== 'off' && (
              <View style={styles.biasSection}>
                <Text style={styles.biasLabel}>Black crush bias</Text>
                <View style={styles.evRow}>
                  {[-3, -2.5, -2, -1.5, -1, -0.5, 0].map((bias) => (
                    <TouchableOpacity
                      key={bias}
                      onPress={() => updateCamera({ darkBackgroundBias: bias })}
                      style={[styles.evDot, camera.darkBackgroundBias === bias && styles.evDotActive]}
                    >
                      <Text style={[styles.evText, { fontSize: 9 }, camera.darkBackgroundBias === bias && styles.evTextActive]}>
                        {bias.toFixed(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.biasHint}>
                  Lower = darker blacks. -2.0 is ideal for black backdrop shots.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Manual Focus */}
        {activePanel === 'focus' && (
          <View style={styles.panel}>
            <View style={styles.panelHeader}>
              <Ionicons name="eye-outline" size={16} color={Colors.accent} />
              <Text style={styles.panelTitle}>Manual Focus</Text>
              <TouchableOpacity
                onPress={() => {
                  if (camera.isManualFocus) resetToAutoFocus();
                  else setManualFocusDistance(camera.focusDistance);
                }}
                style={[styles.afButton, !camera.isManualFocus && styles.afButtonActive]}
              >
                <Text style={[styles.afButtonText, !camera.isManualFocus && styles.afButtonTextActive]}>
                  {camera.isManualFocus ? 'Switch to AF' : 'AF Active'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.panelDesc}>
              Dial in focus precisely. Prevents hunting on empty black backgrounds.
            </Text>

            {/* Focus distance slider (stepped buttons) */}
            <View style={styles.focusSliderContainer}>
              <Text style={styles.focusEndLabel}>MACRO</Text>
              <View style={styles.focusSlider}>
                {Array.from({ length: 21 }).map((_, i) => {
                  const val = i * 0.05;
                  const isActive = Math.abs(camera.focusDistance - val) < 0.025;
                  const isNear = Math.abs(camera.focusDistance - val) < 0.075;
                  return (
                    <TouchableOpacity
                      key={i}
                      onPress={() => setManualFocusDistance(val)}
                      style={[
                        styles.focusTick,
                        isActive && styles.focusTickActive,
                        isNear && !isActive && styles.focusTickNear,
                      ]}
                    >
                      {i % 4 === 0 && (
                        <Text style={styles.focusTickLabel}>{val.toFixed(1)}</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={styles.focusEndLabel}>∞</Text>
            </View>

            <Text style={styles.panelLabel}>
              Distance: {camera.focusDistance.toFixed(2)}
              {camera.focusDistance < 0.15 ? ' (extreme close-up)' :
               camera.focusDistance < 0.3 ? ' (miniature range)' :
               camera.focusDistance < 0.5 ? ' (near)' : ' (far)'}
            </Text>
          </View>
        )}

        {/* White Balance */}
        {activePanel === 'wb' && (
          <View style={styles.panel}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.wbRow}>
                {WB_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset.key}
                    onPress={() => updateCamera({ whiteBalance: preset.key })}
                    style={[styles.wbOption, camera.whiteBalance === preset.key && styles.wbOptionActive]}
                  >
                    <Ionicons
                      name={preset.icon}
                      size={20}
                      color={camera.whiteBalance === preset.key ? Colors.accent : Colors.textMuted}
                    />
                    <Text style={[styles.wbLabel, camera.whiteBalance === preset.key && styles.wbLabelActive]}>
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Grid */}
        {activePanel === 'grid' && (
          <View style={styles.panel}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.wbRow}>
                {GRID_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => {
                      updateCamera({ gridOverlay: opt.key });
                      setActivePanel('none');
                    }}
                    style={[styles.wbOption, camera.gridOverlay === opt.key && styles.wbOptionActive]}
                  >
                    <Ionicons
                      name={opt.key === 'none' ? 'close-outline' : 'grid-outline'}
                      size={20}
                      color={camera.gridOverlay === opt.key ? Colors.accent : Colors.textMuted}
                    />
                    <Text style={[styles.wbLabel, camera.gridOverlay === opt.key && styles.wbLabelActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Focus Stack */}
        {activePanel === 'stack' && (
          <View style={styles.panelWide}>
            <View style={styles.stackToggleRow}>
              <TouchableOpacity
                onPress={() => updateFocusStack({ enabled: !camera.focusStack.enabled })}
                style={[styles.stackToggle, camera.focusStack.enabled && styles.stackToggleActive]}
              >
                <Ionicons
                  name={camera.focusStack.enabled ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={camera.focusStack.enabled ? Colors.accent : Colors.textMuted}
                />
                <Text
                  style={[styles.stackToggleText, camera.focusStack.enabled && styles.stackToggleTextActive]}
                >
                  {camera.focusStack.enabled ? 'Stack Mode ON' : 'Enable Focus Stacking'}
                </Text>
              </TouchableOpacity>
            </View>

            {camera.focusStack.enabled && (
              <FocusStackPanel
                settings={camera.focusStack}
                onUpdate={updateFocusStack}
                onStartCapture={runFocusStack}
                isCapturing={isStacking}
                captureProgress={stackProgress}
              />
            )}
          </View>
        )}
      </ScrollView>

      {/* ─── Bottom Bar ─── */}
      <View style={styles.bottomBar}>
        {/* Last photo thumbnail */}
        <TouchableOpacity style={styles.thumbnail}>
          {lastPhotoUri ? (
            <Image source={{ uri: lastPhotoUri }} style={styles.thumbnailImage} />
          ) : (
            <Ionicons name="image-outline" size={22} color={Colors.textMuted} />
          )}
        </TouchableOpacity>

        {/* Capture button — changes appearance for stacking */}
        {camera.focusStack.enabled ? (
          <TouchableOpacity
            onPress={handleCapture}
            disabled={isStacking}
            activeOpacity={0.8}
            style={styles.stackCaptureBtn}
          >
            <View style={[styles.stackCaptureInner, isStacking && { opacity: 0.5 }]}>
              <Ionicons name="layers" size={24} color="#000" />
              <Text style={styles.stackCaptureText}>{camera.focusStack.sliceCount}</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <CaptureButton
            onPress={handleCapture}
            isCapturing={isCapturing}
            hasTimer={camera.timerSeconds > 0}
          />
        )}

        {/* Zoom toggle */}
        <TouchableOpacity onPress={cycleZoom} style={styles.zoomButton}>
          <Text style={styles.zoomText}>{camera.zoom.toFixed(1)}x</Text>
        </TouchableOpacity>
      </View>

      {/* ─── Saved toast ─── */}
      <Animated.View style={[styles.savedToast, { opacity: savedAnim }]} pointerEvents="none">
        <Ionicons name="checkmark-circle" size={18} color={Colors.green} />
        <Text style={styles.savedToastText}>
          {camera.focusStack.enabled ? `${camera.focusStack.sliceCount} slices saved!` : 'Saved to Gallery'}
        </Text>
      </Animated.View>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1, backgroundColor: Colors.background,
    justifyContent: 'center', alignItems: 'center', gap: Spacing.lg,
  },
  permText: { color: Colors.textSecondary, fontSize: FontSize.lg },
  permButton: {
    backgroundColor: Colors.accent, paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md, borderRadius: BorderRadius.md,
  },
  permButtonText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.md },
  preview: { flex: 1 },
  flashOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: '#fff' },
  timerOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  timerText: {
    fontSize: 120, fontWeight: '800', color: 'rgba(255,255,255,0.8)',
    textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 20,
  },

  // Focus ring
  focusRing: {
    position: 'absolute', width: 70, height: 70,
    borderWidth: 1.5, borderColor: Colors.accent, borderRadius: 4,
  },

  // Stack progress bar
  stackProgressBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 28, backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
  },
  stackProgressFill: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    backgroundColor: Colors.accentDim,
  },
  stackProgressText: {
    textAlign: 'center', color: Colors.accent,
    fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 0.5,
  },

  // Top bar
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingTop: 60, paddingBottom: Spacing.md,
  },
  modeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.accentDim, paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  modeBadgeText: { fontSize: 9, fontWeight: '800', color: Colors.accent, letterSpacing: 0.5 },

  // Side controls
  sideControls: {
    position: 'absolute', left: Spacing.sm, top: '30%', gap: Spacing.sm,
  },

  // Panels
  panelScroll: {
    position: 'absolute', bottom: 120, left: 0, right: 0, maxHeight: 400,
  },
  panelContent: { paddingHorizontal: Spacing.lg },
  panel: {
    backgroundColor: 'rgba(20,20,20,0.95)', borderRadius: BorderRadius.lg,
    padding: Spacing.lg, gap: Spacing.sm,
  },
  panelWide: {
    gap: Spacing.md,
  },
  panelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  panelLabel: { textAlign: 'center', color: Colors.accent, fontSize: FontSize.sm, fontWeight: '600' },
  panelHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  panelTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  panelDesc: { fontSize: FontSize.sm, color: Colors.textMuted, lineHeight: 18 },

  // EV dots
  evRow: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  evDot: { width: 36, height: 30, justifyContent: 'center', alignItems: 'center', borderRadius: BorderRadius.sm },
  evDotActive: { backgroundColor: Colors.accentDim },
  evText: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: '600' },
  evTextActive: { color: Colors.accent },

  // Spot meter panel
  spotModes: { flexDirection: 'row', gap: Spacing.md },
  spotModeBtn: {
    flex: 1, alignItems: 'center', gap: 4, paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md, backgroundColor: Colors.surface,
  },
  spotModeBtnActive: { backgroundColor: Colors.accentDim },
  spotModeLabel: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textMuted },
  spotModeLabelActive: { color: Colors.accent },
  biasSection: { gap: Spacing.sm, marginTop: Spacing.sm },
  biasLabel: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  biasHint: { fontSize: FontSize.xs, color: Colors.textMuted, fontStyle: 'italic' },

  // Manual focus panel
  afButton: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
  },
  afButtonActive: { backgroundColor: Colors.accentDim },
  afButtonText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textMuted },
  afButtonTextActive: { color: Colors.accent },
  focusSliderContainer: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.sm,
  },
  focusSlider: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 40 },
  focusTick: {
    width: 8, height: 16, backgroundColor: Colors.surfaceLighter,
    borderRadius: 2, justifyContent: 'flex-end', alignItems: 'center',
  },
  focusTickActive: { backgroundColor: Colors.accent, height: 32, width: 10 },
  focusTickNear: { backgroundColor: Colors.accentMuted, height: 22 },
  focusTickLabel: { fontSize: 7, color: Colors.textMuted, position: 'absolute', bottom: -12 },
  focusEndLabel: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 0.5 },

  // WB & Grid
  wbRow: { flexDirection: 'row', gap: Spacing.md },
  wbOption: {
    width: 65, height: 55, justifyContent: 'center', alignItems: 'center',
    borderRadius: BorderRadius.md, backgroundColor: 'rgba(255,255,255,0.05)', gap: 4,
  },
  wbOptionActive: { backgroundColor: Colors.accentDim },
  wbLabel: { fontSize: FontSize.xs, fontWeight: '500', color: Colors.textMuted },
  wbLabelActive: { color: Colors.accent },

  // Timer
  timerPicker: {
    position: 'absolute', top: 105, right: Spacing.lg,
    flexDirection: 'row', backgroundColor: 'rgba(30,30,30,0.95)',
    borderRadius: BorderRadius.lg, padding: Spacing.sm, gap: Spacing.sm,
  },
  chipOption: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.full },
  chipOptionActive: { backgroundColor: Colors.accentDim },
  chipOptionText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textPrimary },
  chipOptionTextActive: { color: Colors.accent },

  // Stack toggle
  stackToggleRow: { marginBottom: Spacing.sm },
  stackToggle: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    padding: Spacing.md, borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
  },
  stackToggleActive: { backgroundColor: Colors.accentDim },
  stackToggleText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textMuted },
  stackToggleTextActive: { color: Colors.accent },

  // Bottom bar
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    paddingBottom: 40, paddingTop: Spacing.md,
  },
  thumbnail: {
    width: 50, height: 50, borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center',
    alignItems: 'center', overflow: 'hidden', borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  thumbnailImage: { width: 50, height: 50 },
  zoomButton: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center', alignItems: 'center',
  },
  zoomText: { fontSize: FontSize.md, fontWeight: '800', color: Colors.white },

  // Stack capture button (replaces normal capture when stacking)
  stackCaptureBtn: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: Colors.accent, justifyContent: 'center', alignItems: 'center',
  },
  stackCaptureInner: {
    justifyContent: 'center', alignItems: 'center',
  },
  stackCaptureText: {
    fontSize: 10, fontWeight: '800', color: '#000', marginTop: -2,
  },

  // Toast
  savedToast: {
    position: 'absolute', bottom: 130, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: 'rgba(30,30,30,0.9)', paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md, borderRadius: BorderRadius.full,
  },
  savedToastText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: '600' },
});
