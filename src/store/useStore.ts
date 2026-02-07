// src/store/useStore.ts
// Global state management with Zustand

import { create } from 'zustand';

// ─── Types ───────────────────────────────────────────────────────

export interface MiniPhoto {
  id: string;
  uri: string;
  dateTaken: string;
  name: string;
  gameSystem: string;
  faction: string;
  tags: string[];
  notes: string;
  isFavorite: boolean;
  width?: number;
  height?: number;
  /** If this photo is part of a focus stack group */
  stackGroupId?: string;
  /** Focus distance at which this was captured (0-1) */
  focusDistanceAtCapture?: number;
}

export type GridOverlayType = 'none' | 'ruleOfThirds' | 'centerCross' | 'goldenRatio' | 'diagonal';
export type WhiteBalancePreset = 'auto' | 'daylight' | 'tungsten' | 'fluorescent' | 'cloudy';
export type TimerSeconds = 0 | 2 | 5 | 10;
export type SpotMeterMode = 'off' | 'center' | 'tap';

export interface FocusStackSettings {
  enabled: boolean;
  /** Number of slices to capture */
  sliceCount: number;
  /** Starting focus distance (0.0 = macro closest) */
  startDistance: number;
  /** Ending focus distance (1.0 = infinity) */
  endDistance: number;
  /** Delay between captures in ms (to let lens settle) */
  settleDelayMs: number;
}

export interface CameraSettings {
  gridOverlay: GridOverlayType;
  timerSeconds: TimerSeconds;
  flashMode: 'off' | 'on' | 'auto';
  exposureBias: number;
  zoom: number;
  whiteBalance: WhiteBalancePreset;

  // ── Manual Focus ──
  isManualFocus: boolean;
  /** 0.0 = closest macro, 1.0 = infinity */
  focusDistance: number;

  // ── Spot Metering ──
  spotMeterMode: SpotMeterMode;
  /** Auto-bias when spot metering detects dark background */
  darkBackgroundBias: number;

  // ── Focus Stacking ──
  focusStack: FocusStackSettings;
}

export interface AppSettings {
  defaultGameSystem: string;
  defaultGridOverlay: GridOverlayType;
  defaultTimerSeconds: TimerSeconds;
  autoSaveToLibrary: boolean;
  hapticFeedback: boolean;
  highResCapture: boolean;
}

interface AppState {
  // Photos
  photos: MiniPhoto[];
  addPhoto: (photo: MiniPhoto) => void;
  addPhotos: (photos: MiniPhoto[]) => void;
  updatePhoto: (id: string, updates: Partial<MiniPhoto>) => void;
  deletePhoto: (id: string) => void;
  toggleFavorite: (id: string) => void;
  deleteStackGroup: (groupId: string) => void;

  // Camera
  camera: CameraSettings;
  updateCamera: (updates: Partial<CameraSettings>) => void;
  updateFocusStack: (updates: Partial<FocusStackSettings>) => void;
  resetCamera: () => void;

  // Settings
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Filters
  selectedGameFilter: string;
  setGameFilter: (filter: string) => void;
  showFavoritesOnly: boolean;
  setShowFavoritesOnly: (show: boolean) => void;
}

// ─── Defaults ────────────────────────────────────────────────────

const defaultFocusStackSettings: FocusStackSettings = {
  enabled: false,
  sliceCount: 6,
  startDistance: 0.1,
  endDistance: 0.6,
  settleDelayMs: 400,
};

const defaultCameraSettings: CameraSettings = {
  gridOverlay: 'ruleOfThirds',
  timerSeconds: 0,
  flashMode: 'off',
  exposureBias: 0,
  zoom: 1,
  whiteBalance: 'auto',
  isManualFocus: false,
  focusDistance: 0.3,
  spotMeterMode: 'off',
  darkBackgroundBias: -2.0,
  focusStack: { ...defaultFocusStackSettings },
};

const defaultAppSettings: AppSettings = {
  defaultGameSystem: 'Warhammer 40K',
  defaultGridOverlay: 'ruleOfThirds',
  defaultTimerSeconds: 0,
  autoSaveToLibrary: false,
  hapticFeedback: true,
  highResCapture: true,
};

// ─── Store ───────────────────────────────────────────────────────

export const useStore = create<AppState>((set) => ({
  // Photos
  photos: [],
  addPhoto: (photo) =>
    set((state) => ({ photos: [...state.photos, photo] })),
  addPhotos: (newPhotos) =>
    set((state) => ({ photos: [...state.photos, ...newPhotos] })),
  updatePhoto: (id, updates) =>
    set((state) => ({
      photos: state.photos.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  deletePhoto: (id) =>
    set((state) => ({
      photos: state.photos.filter((p) => p.id !== id),
    })),
  toggleFavorite: (id) =>
    set((state) => ({
      photos: state.photos.map((p) =>
        p.id === id ? { ...p, isFavorite: !p.isFavorite } : p
      ),
    })),
  deleteStackGroup: (groupId) =>
    set((state) => ({
      photos: state.photos.filter((p) => p.stackGroupId !== groupId),
    })),

  // Camera
  camera: { ...defaultCameraSettings },
  updateCamera: (updates) =>
    set((state) => ({ camera: { ...state.camera, ...updates } })),
  updateFocusStack: (updates) =>
    set((state) => ({
      camera: {
        ...state.camera,
        focusStack: { ...state.camera.focusStack, ...updates },
      },
    })),
  resetCamera: () => set({ camera: { ...defaultCameraSettings } }),

  // Settings
  settings: { ...defaultAppSettings },
  updateSettings: (updates) =>
    set((state) => ({ settings: { ...state.settings, ...updates } })),

  // Filters
  selectedGameFilter: 'All',
  setGameFilter: (filter) => set({ selectedGameFilter: filter }),
  showFavoritesOnly: false,
  setShowFavoritesOnly: (show) => set({ showFavoritesOnly: show }),
}));
