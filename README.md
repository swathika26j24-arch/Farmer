# Kisora

React Native mobile application built with **Expo** and **JavaScript** (no TypeScript, Flutter, Dart, or web-only React).

## Tech Stack

- React Native (`0.88.2`)
- Expo (`~58.1.5`)
- JavaScript (`.js`)
- React Navigation (Native Stack + Bottom Tabs)
- `@expo/vector-icons`

## Getting Started

```bash
cd Kisora
npm start          # Start Expo dev server
npm run android    # Open on Android emulator / device
npm run ios        # Open on iOS simulator (macOS) / Expo Go
```

## Folder Structure

```
Kisora/
├── App.js                        # Root component (SafeAreaProvider, AppProvider, AppNavigator)
├── index.js                      # Expo entry point
├── app.json                      # Expo app configuration
├── jsconfig.json                 # JavaScript editor config
├── package.json
├── assets/                       # App icons, splash screen, images, and fonts
│   ├── images/
│   └── fonts/
└── src/
    ├── assets/                   # Static asset exports for JS imports
    ├── components/               # Reusable React Native UI components
    ├── constants/                # App config and route names
    ├── context/                  # React Context providers
    ├── hooks/                    # Custom React hooks
    ├── navigation/               # React Navigation stacks and tabs
    ├── screens/                  # App screens (Home, Explore, Profile)
    ├── services/                 # API client and data services
    ├── theme/                    # Colors, spacing, radius, typography tokens
    └── utils/                    # Pure helper utilities
```
