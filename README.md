# Kisora

An offline-first React Native mobile application built with **Expo** and **JavaScript** that helps farmers discover government schemes, check potential eligibility, compare benefits side by side, prepare required documents, and track their decisions.

> **Non-Government Affiliation Disclaimer:** Kisora is an independent informational mobile application. It is **not** affiliated with, endorsed by, or operated on behalf of the Government of India, any State Government, ministry, bank, or CSC. The bundled scheme catalog is clearly labeled **`SAMPLE DATA`**. Always verify eligibility, benefits, and deadlines directly on official `.gov.in` / `.nic.in` portals.

---

## Tech Stack

- **Framework:** React Native (`0.88.2`) · Expo SDK `58` (`~58.1.5`)
- **Language:** JavaScript (`.js` only — no TypeScript, Flutter, Dart, or web-only React)
- **Navigation:** React Navigation v7 (`@react-navigation/native`, `native-stack`, `bottom-tabs`)
- **Offline Storage:** `@react-native-async-storage/async-storage` (`2.2.0`)
- **Local Reminders:** `expo-notifications` (`~58.1.12`)
- **Icons:** `@expo/vector-icons` (`Ionicons`)
- **Theme:** Green (`#236B36` / `#134522`), White (`#FFFFFF`), and Cream (`#FAF6EC`) with light & dark mode support

---

## Features & Screens (14 total)

- **Splash & Onboarding:** Branded animated Splash screen → 4-slide Onboarding covering **English / தமிழ் (Tamil)** selection, Scheme Discovery, Eligibility Checking, and Benefit Comparison.
- **Bottom Tabs (4):**
  - **Home:** Greeting hero with live stats, inline search, quick tools, scheme category cards, featured schemes, offline saved preview, and application guide shortcuts with progress bars.
  - **Schemes:** Optimized `FlatList` directory with tokenized search, category icon/count chips, collapsible filter drawer (**Government Coverage**, **Benefit Type**, **State**), sorting, removable filter tags, empty states, and floating **CompareTray**.
  - **Saved Schemes:** Offline bookmarks persisted in `AsyncStorage` with validated restore on restart, pull-to-refresh, search/category filters, remove with **Undo**, and clear-all confirmation.
  - **Profile:** Editable farmer profile (name, district, land size, state, category, irrigation, crops), quick `EN` / `தமிழ்` toggle, status badges, local data counts, and menu navigation.
- **Stack Screens (8):**
  - **Scheme Details:** Benefits, eligibility summary + live profile check, required documents with checklist state, numbered application steps, official references (validated HTTPS `.gov.in`/`.nic.in` links), share button, and verification status (`Bundled Data` vs `Cached Offline`, review date, sample label).
  - **Eligibility Check:** Scheme-specific rule evaluator with structured pass/info/missing/fail breakdown, status filters, numeric validation, and clear **estimate only / no guarantee of approval** notices.
  - **Compare Schemes:** Side-by-side matrix for **up to 4 schemes** with inline picker, highlight-differences toggle, benefits, eligibility, documents, application procedures, deadlines, and verification status.
  - **Application Guide:** Guide picker fallback, **3-state document checklists (`Prepared`, `Pending`, `N/A`)** excluding `N/A` from readiness %, step checkboxes, locally saved personal notes, optional document reminders, and per-scheme reset.
  - **Decision History:** Logs viewed schemes, eligibility checks, comparisons, and guide progress with counts, filters, per-entry deletion + **Undo**, and clear filtered/all history.
  - **Settings:** Theme switcher + Green/White/Cream swatch preview, English/Tamil selector, default state picker, notification permission status + optional local reminders, offline mode toggle, **granular local data management** (cache/saved/history/reminders), share data summary, replay onboarding, and reset all local data.
  - **Help & FAQs:** Segmented **Help & Links** (quick guide, 10 official `.gov.in`/`.nic.in` portals & helplines, glossary), searchable **FAQ**, and **About**.
  - **About & Privacy:** Dedicated standalone screen with app/dataset version, **Non-Government Affiliation Disclaimer**, and local-first privacy summary.

---

## Setup

### Prerequisites
- Node.js `>= 20` (verified on `v24.12.0`)
- npm `>= 10`
- Expo Go app on Android/iOS **or** an Android emulator / simulator

### Install & Run
```powershell
cd Kisora
npm install
npm start          # Start Expo dev server
npm run android    # Open on Android emulator / connected device
npm run ios        # Open on iOS simulator (macOS)
```

---

## Testing & Verification

Run the automated Node test suite (`node:test`):

```powershell
npm test
```

### What Is Verified
- **Automated unit tests (`tests/kisora.test.mjs` — `11 / 11` passing):**
  - Dataset integrity (10 unique schemes, `SAMPLE DATA` labels, verification dates, official `.gov.in`/`.nic.in` URLs)
  - Official resources, privacy points, FAQs, glossary, and non-government disclaimer
  - Unique `ROUTES` and `STORAGE_KEYS`
  - `searchService` (normalization, multi-token search, ranking, ministry match, empty/no-match)
  - `filterService` (category, state, benefit type, government coverage, combined filters, counts, sorting)
  - `eligibilityEngine` (pass/fail/missing rules, TN-only rule, income threshold, non-guarantee disclaimer)
  - `checklist.js` (`prepared`, `pending`, `not_applicable`, legacy `checkedDocumentIds`, `N/A` denominator exclusion)
  - English & Tamil i18n dictionary parity (`118 / 118` keys) and `translateKey` fallback
  - Safe `formatters.js` (`formatDate`, `formatRelativeTime`, `formatCurrencyINR`, `formatLandSize`)
  - URL & phone security validation rules (HTTPS `.gov.in`/`.nic.in` only; blocks `http:`, `javascript:`, lookalike hosts)
- **Static audit:** Zero broken imports, zero unregistered navigation routes, zero invalid `Ionicons` glyphs, zero no-op button handlers, zero unused imports, zero `console.log` statements, zero web-only HTML/TS/Dart files.
- **Cross-platform Metro bundle exports:** Verified both **Android** and **iOS** Hermes bundles export cleanly with `npx expo export`.

---

## Security, Privacy & Accessibility

- **External links:** All portal links pass through `src/utils/urlSecurity.js` (`openOfficialUrl`), allowing **only** `https:` URLs ending in `.gov.in` or `.nic.in`. Helpline numbers are validated before invoking `tel:`.
- **HTTPS-only API helper:** `src/services/api.js` rejects non-HTTPS `EXPO_PUBLIC_API_URL` endpoints.
- **Minimal permissions:** Android allows only `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, and `VIBRATE`. Location, camera, microphone, contacts, and SMS are explicitly blocked in `app.json`.
- **Local-only data:** No login, no cloud database, no Aadhaar/PAN/bank/OTP collection. Inline warnings remind users not to store sensitive IDs in personal notes.
- **Accessibility:** Interactive components (`Button`, `Card`, `Input`, `AppHeader`, `SearchBar`, `FilterChips`, `SchemeCard`, `CompareTray`, checklist controls, tabs, and FAQs) provide `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` for TalkBack / VoiceOver.

---

## Android APK & AAB Build (Expo + EAS)

Configuration lives in [`app.json`](app.json) (`com.kisora.farmer`, version `1.0.0`, adaptive & monochrome icons in `assets/`) and [`eas.json`](eas.json):

| Profile | Output | NPM Script |
|---|---|---|
| `development` | Dev client APK | — |
| `preview` | Standalone testable APK | `npm run build:preview` |
| `production-apk` | Release APK | `npm run build:apk` |
| `production` | Play Store App Bundle (`.aab`) | `npm run build:aab` |

### Steps to Build
```powershell
npm install -g eas-cli      # install EAS CLI once
eas login                   # sign in to your Expo account
cd e:\Farmer\Kisora
eas init                    # links an Expo projectId into app.json
npm run build:preview       # builds a standalone sideloadable Android APK
```

For Play Store release artifacts:
```powershell
npm run build:apk           # direct release APK
npm run build:aab           # signed Google Play App Bundle (.aab)
```

---

## Known Limitations

- **Sample dataset:** All 10 bundled schemes are structured example records (`1.0.0-sample`, reviewed `2026-12-24`). Live government notifications, budgets, and deadlines are not fetched from a backend API yet.
- **No cloud sync / accounts:** All profile details, saved schemes, checklists, reminders, and history live locally on the device (`AsyncStorage`). Reinstalling the app or clearing app storage removes local data.
- **Tamil localization coverage:** Splash, Onboarding, tabs, stack headers, Home, Schemes, Saved Schemes, History, Profile, and Settings are translated via `src/i18n/{en,ta}.js`. Full body copy inside scheme records, FAQs, and some detail/eligibility/guide sub-labels currently remains in English.
- **Local notifications:** On Android 13+ and physical devices, timed notifications require user permission. If denied or running in an unsupported environment, reminders still save in-app only.
- **Device testing:** Automated tests and Android/iOS Metro Hermes bundle exports pass, but live emulator/physical-device UI tapping, OS notification delivery, and APK cloud build were not executed in this environment (`eas-cli` is not installed/authenticated here).

---

## Project Structure

```text
Kisora/
├── App.js                        # SafeAreaProvider + AppProviders + AppNavigator
├── index.js                      # Expo root registration
├── app.json                      # App name, package ID, icons, permissions, plugins
├── eas.json                      # EAS Build profiles (APK & AAB)
├── jsconfig.json                 # JavaScript editor config
├── package.json
├── assets/                       # Branded green & cream icon, adaptive icon, splash, favicon
├── tests/kisora.test.mjs         # Automated Node test suite
└── src/
    ├── assets/                   # Central static asset exports
    ├── components/
    │   ├── common/               # ScreenContainer, SearchBar, SectionHeader, EmptyState
    │   ├── schemes/              # SchemeCard, FilterChips, StatusBadge, CompareTray, DataSourceBanner
    │   └── ui/                   # Button, Card, Input, AppHeader
    ├── constants/                # APP_CONFIG, ROUTES, STORAGE_KEYS
    ├── context/                  # Settings, Profile, Schemes, Reminders, History, AppProviders
    ├── data/                     # schemes.js, options.js, faqs.js, resources.js
    ├── hooks/                    # Domain & theme/translation hooks
    ├── i18n/                     # en.js, ta.js, index.js
    ├── navigation/               # AppNavigator (Splash → Onboarding → Tabs + Stack), MainTabNavigator
    ├── screens/                  # 14 screens
    ├── services/                 # storage, search, filter, scheme, bookmark, comparison, eligibility, notification, api
    ├── theme/                    # colors (green/white/cream + dark), spacing, layout, radius, shadows, typography
    └── utils/                    # checklist.js, formatters.js, helpers.js, urlSecurity.js
```
