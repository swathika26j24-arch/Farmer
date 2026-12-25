# Kisora

React Native mobile application built with **Expo** and **JavaScript** (no TypeScript, Flutter, Dart, or web-only React).

> **Disclaimer:** Kisora is an independent, non-government informational app. Sample scheme records are clearly labeled `SAMPLE DATA`. Always verify live rules, benefits, and deadlines on official `.gov.in` / `.nic.in` portals.

## Tech Stack

- React Native (`0.88.2`) · Expo (`~58.1.5`) · JavaScript (`.js`)
- React Navigation v7 (Native Stack + 4 Bottom Tabs)
- `@react-native-async-storage/async-storage` (offline-first persistence)
- `expo-notifications` (optional local task reminders)
- `@expo/vector-icons`

## Getting Started

```powershell
cd Kisora
npm install
npm start          # Start Expo dev server
npm run android    # Open on Android emulator / device
npm test           # Run automated Node test suite
```

## Android Build (Expo & EAS)

App configuration lives in [`app.json`](app.json) (`com.kisora.farmer`, version `1.0.0`) and build profiles live in [`eas.json`](eas.json):

| Profile | Artifact | Use |
|---|---|---|
| `development` | APK (dev client) | Internal debugging |
| `preview` | Standalone APK | Direct sideload testing on Android phones |
| `production-apk` | Release APK | Direct release APK |
| `production` | App Bundle (`.aab`) | Google Play Store upload |

```powershell
npm install -g eas-cli     # once
eas login                  # sign in to your Expo account
eas init                   # links projectId into app.json
eas build --platform android --profile preview
```

For a release APK or Play Store AAB:

```powershell
npm run build:apk          # eas build --platform android --profile production-apk
npm run build:aab          # eas build --platform android --profile production
```

## Project Structure

```text
Kisora/
├── App.js                 # Root component (SafeAreaProvider + AppProviders + AppNavigator)
├── app.json               # Expo config (name, icons, package ID, permissions, plugins)
├── eas.json               # EAS Build profiles (APK & AAB)
├── assets/                # Branded Kisora icon & splash artwork
├── tests/kisora.test.mjs  # Automated logic, data, i18n, and URL security tests
└── src/
    ├── components/        # Reusable UI kit (Button, Card, Input, AppHeader, SchemeCard, etc.)
    ├── constants/         # ROUTES, STORAGE_KEYS, APP_CONFIG
    ├── context/           # Settings, Profile, Schemes, Reminders, History providers
    ├── data/              # Sample schemes dataset, FAQs, official resources, options
    ├── hooks/             # Custom React hooks
    ├── i18n/              # English & Tamil JavaScript dictionaries
    ├── navigation/        # Splash → Onboarding → Tabs + Stack
    ├── screens/           # All 14 screens (incl. Splash, Onboarding, About)
    ├── services/          # Storage, search, filters, bookmarks, compare, eligibility, notifications
    ├── theme/             # Green, white, and cream design tokens
    └── utils/             # Checklist stats, formatters, URL/phone security validator
```
