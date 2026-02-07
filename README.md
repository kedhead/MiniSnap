# 📸 MiniSnap — Miniature Photography Studio

A cross-platform camera app built with React Native + Expo, purpose-built for photographing Warhammer, board game, and tabletop miniatures. Optimizes every camera setting for capturing small, detailed painted models.

Works on **both iOS and Android** — developed entirely on **Windows**.

---

## ✨ Features

### 📷 Camera (Optimized for Miniatures)
- **Exposure Compensation** — EV bias control (-3 to +3) to properly expose dark/bright models
- **White Balance Presets** — Auto, Daylight, Tungsten, Fluorescent, Cloudy
- **Composition Grids** — Rule of Thirds, Center Cross, Golden Ratio, Diagonal
- **Timer** — 2s, 5s, 10s to eliminate camera shake at close range
- **Zoom Control** — Quick toggle 1x / 2x / 3x
- **Flash Control** — On, Off, Auto
- **Tap-to-Focus** — Tap anywhere on the preview to set focus point
- **Max Quality Capture** — Full sensor resolution via Vision Camera

### 🖼 Gallery
- **Game System Filters** — Warhammer 40K, Age of Sigmar, Kill Team, Star Wars: Legion, Marvel Crisis Protocol, D&D, and 10+ more
- **Faction Tagging** — Full 40K and AoS faction lists built in
- **Quick Tags** — WIP, Finished, NMM, OSL, Contrast, Kitbash, Competition, Speed Paint, etc.
- **Search** — Find by name, faction, tag, or notes
- **Favorites** — Heart your best shots
- **Share & Export** — Save to camera roll or share directly

### 💡 Photography Tips
- 8 expandable guides covering lighting, stabilization, backgrounds, focus, white balance, angles, and post-processing
- Recommended camera settings card
- Pro tips for each technique

### ⚙️ Settings
- Default game system, grid, and timer
- Auto-save to photo library
- Haptic feedback toggle

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.76 + Expo SDK 52 |
| Navigation | Expo Router (file-based) |
| Camera | react-native-vision-camera v4 |
| State | Zustand |
| Language | TypeScript |
| Icons | @expo/vector-icons (Ionicons) |

**Zero backend required** — everything runs locally on-device.

---

## 🚀 Getting Started (Windows)

### Prerequisites

1. **Node.js 18+** — [Download](https://nodejs.org/)
2. **Expo CLI** — comes with npx, no global install needed
3. **Android Studio** (for Android testing) — [Download](https://developer.android.com/studio)
   - Install the Android SDK
   - Create an emulator (or use a physical Android device)
4. **EAS CLI** (for building iOS/production builds):
   ```bash
   npm install -g eas-cli
   ```
5. **Expo account** — [Sign up free](https://expo.dev/signup)

### Setup

```bash
# Clone or extract the project
cd MiniSnap-RN

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running on Android (on Windows)

```bash
# With Android emulator running:
npx expo start --android

# Or scan the QR code with Expo Go app on your physical Android device
```

### Running on iOS (without a Mac!)

You have two options:

#### Option A: Expo Go (Quick Testing)
1. Install "Expo Go" from the App Store on your iPhone
2. Run `npx expo start` on your Windows PC
3. Scan the QR code with your iPhone camera
4. ⚠️ Note: Vision Camera requires a development build, so camera features won't work in Expo Go. The UI/Gallery/Tips/Settings will all work.

#### Option B: EAS Build (Full Features — Recommended)
```bash
# Login to Expo
eas login

# Build for iOS (runs on Expo's cloud Macs — FREE tier available!)
eas build --platform ios --profile development

# Build for Android
eas build --platform android --profile development

# Build both
eas build --platform all --profile development
```

The iOS build runs on Expo's cloud Mac infrastructure. The free tier gives you **30 builds/month** which is more than enough.

Once built, install the development build on your device and connect to your local dev server.

### Production Builds

```bash
# Production iOS build (for App Store)
eas build --platform ios --profile production

# Production Android build (for Play Store)
eas build --platform android --profile production

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

---

## 📂 Project Structure

```
MiniSnap-RN/
├── app/                          # Expo Router pages
│   ├── _layout.tsx               # Tab navigation layout
│   ├── index.tsx                 # Camera tab (home)
│   ├── gallery.tsx               # Gallery tab
│   ├── tips.tsx                  # Tips tab
│   ├── settings.tsx              # Settings tab
│   └── photo/
│       └── [id].tsx              # Photo detail (dynamic route)
├── src/
│   ├── screens/
│   │   ├── CameraScreen.tsx      # Camera UI + Vision Camera
│   │   ├── GalleryScreen.tsx     # Photo grid browser
│   │   ├── PhotoDetailScreen.tsx # Photo view + metadata editor
│   │   ├── TipsScreen.tsx        # Photography guides
│   │   └── SettingsScreen.tsx    # App preferences
│   ├── components/
│   │   ├── GridOverlay.tsx       # Composition grid overlays
│   │   └── UI.tsx                # Reusable components
│   ├── store/
│   │   └── useStore.ts           # Zustand state management
│   ├── data/
│   │   └── gameSystems.ts        # Game systems, factions, tags
│   └── utils/
│       └── theme.ts              # Colors, spacing, typography
├── app.json                      # Expo configuration
├── eas.json                      # EAS Build configuration
├── package.json
├── tsconfig.json
└── babel.config.js
```

---

## 🎯 Why MiniSnap?

Standard camera apps aren't optimized for macro photography of small objects. MiniSnap addresses:

- **Exposure control** — Dark Necron models and bright Stormcast both need different exposure
- **White balance** — Your Mephiston Red should look like Mephiston Red, not orange
- **Camera shake** — Built-in timer eliminates blur at close range
- **Composition** — Grid overlays designed for single model and diorama framing
- **Organization** — Tag by game system, faction, and painting progress
- **Hobby context** — Built-in faction lists, painting tags, and photography tips specific to miniatures

---

## 🔧 Customization

### Adding a New Game System
Edit `src/data/gameSystems.ts` — add to the `GAME_SYSTEMS` array and optionally create a faction list.

### Adding Tags
Edit the `QUICK_TAGS` array in `src/data/gameSystems.ts`.

### Changing the Color Scheme
Edit `src/utils/theme.ts` — all colors are centralized there.

---

Built for the miniature painting community. 🎨 Paint more. Photograph better.
