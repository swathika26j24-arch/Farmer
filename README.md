# 1. Project Title – Farmers Benefits

**Farmers Benefits** is an offline-first mobile application codebase designed to organize agricultural government benefit procedures into understandable steps, support rule-based eligibility estimation and side-by-side comparison, provide official portal references, and retain local decision and learning records.

> **Disclaimer:** This is an independent, non-government informational project. It is **not** affiliated with, endorsed by, or operated on behalf of the Government of India, any State Government, ministry, bank, or Common Service Centre (CSC). Bundled scheme records are labeled **`SAMPLE DATA`** (`datasetVersion: "1.0.0-sample"`, reviewed `2026-12-24`) for development and demonstration; always verify live rules, amounts, and deadlines on official `.gov.in` / `.nic.in` portals.

---

# 2. App Name and APK File Name – Kisora

| Item | Current Value | Source |
|---|---|---|
| **App Name** | `Kisora` | `app.json` (`expo.name`) |
| **Slug / URL Scheme** | `kisora` | `app.json` (`expo.slug`, `expo.scheme`) |
| **Version** | `1.0.0` (Android `versionCode: 1`, iOS `buildNumber: "1"`) | `app.json` |
| **Android Package ID** | `com.kisora.farmer` | `app.json` (`expo.android.package`) |
| **iOS Bundle Identifier** | `com.kisora.farmer` | `app.json` (`expo.ios.bundleIdentifier`) |
| **APK Build Status** | **Not yet built locally / not committed** (no `.apk` or `.aab` exists in this repo) | Repo scan |
| **Configured Build Profiles** | `development` (APK), `preview` (APK), `production-apk` (APK), `production` (AAB) | `eas.json` |
| **EAS Project ID** | `fde6ee4c-15d6-4ea1-9ae1-f0844dbf8ad2` | `app.json` (`expo.extra.eas.projectId`) |

---

# 3. Tagline

> **"Simplifying Farmer Benefits, Step by Step."**

---

# 4. Project Overview

**Kisora** is built with **React Native (`0.88.2`)**, **Expo SDK 58 (`~58.1.5`)**, and **JavaScript (`.js` only)** using React Navigation v7 and `AsyncStorage`. It requires no account or login and stores profile preferences, bookmarked schemes, comparison selections, document checklists, personal notes, optional reminders, and decision history locally on the device.

The repository currently bundles a structured **sample dataset of 10 schemes** (`src/data/schemes.js`), **10 official portal/helpline references** (`src/data/resources.js`), **6 FAQs and 5 glossary terms** (`src/data/faqs.js`), and **English + Tamil (`en` / `ta`) JavaScript translation dictionaries** (`src/i18n/`).

---

# 5. Problem Statement

Information about agricultural government benefits is spread across multiple central and state portals, PDFs, and local offices. Farmers and applicants commonly face:

- Difficulty discovering which benefits apply to their state, land size, crop, or farmer category.
- Unclear eligibility wording and scattered lists of required documents.
- No simple way to compare multiple schemes side by side before spending time applying.
- Limited connectivity in rural areas when preparing documents offline.
- Difficulty remembering which schemes were viewed, checked, compared, or started.

---

# 6. Proposed Solution

Kisora addresses these problems with an offline-first mobile workflow that:

1. Organizes scheme information into structured cards covering benefits, eligibility rules, required documents, numbered steps, and official references.
2. Evaluates user-entered farm details locally against scheme-specific rules to show **potential eligibility estimates** (explicitly without guaranteeing government approval).
3. Supports **side-by-side comparison of up to 4 schemes** with a difference highlighter.
4. Tracks **3-state document checklists (`Prepared`, `Pending`, `N/A`)**, application step checkboxes, and local notes per scheme.
5. Saves **Decision History** (viewed schemes, eligibility checks, comparisons, and guide progress) and **Saved Schemes** offline using `AsyncStorage`.
6. Offers **English and Tamil** UI selection and optional **local task reminders** with proper OS permission handling.

---

# 7. Objectives

- Organize agricultural benefit procedures into clear, repeatable step-by-step guides.
- Enable offline discovery, search, multi-criteria filtering, and bookmarking without login.
- Provide transparent, non-guaranteeing rule checks that highlight missing profile information.
- Support structured comparison across up to four schemes to aid decision-making.
- Preserve user progress and decision/learning records locally with full user delete/reset control.
- Maintain strict link validation (`.gov.in` / `.nic.in` HTTPS only), minimal Android permissions, and screen-reader accessibility.

---

# 8. Key Features

All items below reflect the **actual current implementation status** in this repository.

| Feature | Status | Details |
|---|---|---|
| **Splash & 4-Slide Onboarding** | Implemented | Animated splash screen (`SplashScreen.js`) and 4-slide pager (`OnboardingScreen.js`) covering English/Tamil selection, Scheme Discovery, Eligibility Checking, and Benefit Comparison. Replayable from Settings. |
| **Scheme Discovery & Home Dashboard** | Implemented | Greeting hero, live stats (`Eligible`, `Saved`, `Schemes`), inline search, category cards, featured schemes, offline saved preview, guide shortcuts with progress bars, and recent history banner (`HomeScreen.js`). |
| **Scheme Directory, Search & Filters** | Implemented | Optimized `FlatList` (`SchemesScreen.js`) with tokenized relevance search (`searchService.js`), category icon/count chips, collapsible filter drawer (**Government Coverage**, **Benefit Type**, **State**), sorting (`Best Match`, `A–Z`, `Reviewed`), removable active filter tags, and empty states. |
| **Scheme Details & Official References** | Implemented | Hero overview, benefits, eligibility summary + live profile check, required documents synced with checklist state, numbered application steps, validated `.gov.in`/`.nic.in` portal links, native share, and verification status card (`SchemeDetailsScreen.js`). |
| **Eligibility Checker** | Implemented | Evaluates scheme-specific rules (`state`, `minLandAcres`, `maxLandAcres`, `categories`, `crops`, `irrigationTypes`, `incomeMax`) with pass/info/missing/fail breakdown, status filters, numeric validation, and non-guarantee disclaimers (`eligibilityEngine.js`, `EligibilityScreen.js`). |
| **4-Scheme Comparison** | Implemented | Side-by-side matrix for **up to 4 schemes** (`CompareScreen.js`, `comparisonService.js`) with inline scheme picker, difference toggle, benefits, eligibility, documents, application procedures, deadlines, and verification status. |
| **Step-by-Step Application Guide & Checklists** | Implemented | Scheme guide picker fallback, progress header, **3-state document checklists (`Prepared`, `Pending`, `N/A`)** excluding `N/A` from readiness %, step checkboxes, local notes (with sensitive-data warning), and per-scheme reset (`ApplicationGuideScreen.js`, `checklist.js`). |
| **Saved Schemes (Bookmarks)** | Implemented | `AsyncStorage` persistence (`@kisora/v1/saved_ids`) with ID validation/deduplication on restart, pull-to-refresh, search/category filters, remove + **Undo**, and clear-all confirmation (`SavedSchemesScreen.js`, `bookmarkService.js`). |
| **Decision History / Learning Record** | Implemented | Logs viewed schemes, eligibility checks, comparisons, and guide progress (`HistoryContext.js`, `HistoryScreen.js`) with counts, category filters, tap-to-reopen, per-entry delete + **Undo**, and clear filtered/all actions. |
| **Offline Cache & Source Distinction** | Implemented | Stores version-matched catalog snapshot in `AsyncStorage` (`@kisora/v1/schemes_cache`), falls back to bundled data, displays review/verification dates, and distinguishes **`Bundled Data`** vs **`Cached Offline`** (`DataSourceBanner.js`, `schemeService.js`). |
| **English & Tamil Localization** | Partially Implemented | Complete key parity (`118 / 118` keys) across `src/i18n/en.js` and `src/i18n/ta.js`, persisted locally. Wired into Splash, Onboarding, tabs, headers, Home, Schemes, Saved, History, Profile, and Settings. Body copy inside scheme records, FAQs, and some detail/eligibility/guide sub-labels remains in English. |
| **Profile, Settings & Local Data Controls** | Implemented | Editable farm profile, quick `EN`/`தமிழ்` toggle, theme (`System`/`Light`/`Dark`), default state selector, local storage counts, per-section clear buttons, share non-sensitive summary, replay onboarding, and full reset (`ProfileScreen.js`, `SettingsScreen.js`). |
| **Optional Local Task Reminders** | Implemented | Uses `expo-notifications` (`~58.1.12`) with permission state badges (`Allowed`, `Denied`, `Not set`, `Unavailable`), `Linking.openSettings()` recovery, quick presets (`In 1 hour`, `Tomorrow 9 AM`, `In 3 days`), and graceful in-app fallback if alerts are denied (`RemindersContext.js`, `notificationService.js`). |
| **Help, FAQ, Glossary & About** | Implemented | Segmented **Help & Links | FAQ | About** (`HelpScreen.js`) plus standalone `AboutScreen.js` with 10 official portals/helplines, searchable FAQ accordion, privacy summary, and non-government-affiliation disclaimer. |
| **Security, Privacy & Accessibility** | Implemented | Strict HTTPS `.gov.in`/`.nic.in` link validation & phone validation (`urlSecurity.js`), HTTPS-only `api.js` helper, minimal Android permissions, no sensitive ID collection, and `accessibilityRole` / `accessibilityLabel` / `accessibilityState` support across shared UI components. |
| **Live Government API Sync** | Planned | `src/services/api.js` provides a hardened HTTPS-only fetch wrapper, but no live backend endpoint is connected. |
| **User Accounts / Cloud Sync** | Planned | Not implemented; all user data is local-only in `AsyncStorage`. |

---

# 9. Target End Users

- Small, marginal, semi-medium, medium, and large **farmers** exploring agricultural government support.
- **Tenant farmers, sharecroppers, and farm families** checking document requirements before visiting banks or CSC kiosks.
- **First-time applicants** who benefit from structured checklists and simple English/Tamil interface labels.
- **Community helpers or family members** assisting farmers in comparing options and organizing paperwork offline.

---

# 10. User Roles and Use Cases

Kisora uses a **single local user role** (no authentication, admin panel, or separate staff roles are implemented):

| Role | Core Use Cases |
|---|---|
| **Local User (Farmer / Applicant)** | Select language (`English` / `தமிழ்`); configure state & farm profile; search and filter schemes offline; review scheme details and official links; estimate potential eligibility; compare up to 4 schemes; bookmark schemes for later; track `Prepared`/`Pending`/`N/A` documents and steps; save personal notes; schedule optional reminders; review or delete decision history; clear/reset local data. |

---

# 11. UI Layouts

All **14 screen files** live in `src/screens/` and use a **Green (`#236B36` / `#134522`), White (`#FFFFFF`), and Cream (`#FAF6EC`)** design system with automatic light/dark support (`src/theme/`).

| Screen File | Navigator / Access | Layout Summary |
|---|---|---|
| `SplashScreen.js` | Pre-navigation gate | Deep forest green canvas, cream leaf emblem, fade/spring animation, localized title & tagline. |
| `OnboardingScreen.js` | First-run gate | Top bar (`EN`/`த` toggle + Skip), 4 paged cards (Language Selection, Scheme Discovery, Eligibility Checking, Benefit Comparison), pagination dots, Back/Next/Get Started. |
| `HomeScreen.js` | Bottom Tab (`HOME`) | Hero card with live counts, inline search bar, Eligibility/Compare buttons, horizontal category cards, featured scheme cards, offline saved preview, guide shortcut progress bars, recent activity banner. |
| `SchemesScreen.js` | Bottom Tab (`SCHEMES`) | Search bar, category chips with counts, collapsible filter drawer (Coverage, Benefit Type, State), sort toggle, removable filter tags, `DataSourceBanner`, `FlatList` of `SchemeCard` items, floating `CompareTray`. |
| `SavedSchemesScreen.js` | Bottom Tab (`SAVED_SCHEMES`) | Hydration loader, search & category chips, bookmark count header + Clear All, `DataSourceBanner`, pull-to-refresh `FlatList`, Remove + Undo bar, `CompareTray`. |
| `ProfileScreen.js` | Bottom Tab (`PROFILE`) | Editable identity & farm profile card, quick `EN`/`தமிழ்` toggle, State/Irrigation/Notifications status badges, local storage counts, navigation menu (Saved, Eligibility, History, Settings, Help, About). |
| `SchemeDetailsScreen.js` | Stack (`SCHEME_DETAILS`) | Overview card (badges, highlight, Save/Compare/Share), Benefits, Eligibility (summary + profile match), Required Documents (with live status pills), numbered Application Steps, Official References, Verification Status. |
| `EligibilityScreen.js` | Stack (`ELIGIBILITY`) | Non-guarantee disclaimer banner, optional single-scheme focus banner, farm profile inputs & chip selectors, result filter chips, per-scheme rule check breakdown cards. |
| `CompareScreen.js` | Stack (`COMPARE`) | Quick-add empty state or toolbar (count, Diff switch, inline Add Scheme picker), horizontally scrollable matrix comparing up to 4 schemes across benefits, coverage, eligibility, documents, steps, deadline, and verification status. |
| `ApplicationGuideScreen.js` | Stack (`APPLICATION_GUIDE`) | All-scheme guide picker fallback, hero readiness progress card (`Prepared`/`Pending`/`N/A`/`Steps`), document filter chips & 3-button status picker, step checkboxes, personal notes input, optional reminder presets, portal/FAQ/Reset actions. |
| `HistoryScreen.js` | Stack (`HISTORY`) | Filter chips with counts, summary strip (`Viewed`/`Checks`/`Compares`/`Guides`), activity cards with open & delete actions, Undo bar, clear filtered/all history button. |
| `SettingsScreen.js` | Stack (`SETTINGS`) | Theme selector + Green/White/Cream swatches, Language radio list, Default State strip, Notification permissions & local task reminder form/list, Offline toggle, granular local data management table, Share Data Summary, Replay Onboarding, Reset All. |
| `HelpScreen.js` | Stack (`HELP`) | Segmented **Help & Links | FAQ | About** tabs, quick start guide, 10 official portal/helpline cards, glossary, searchable FAQ accordion. |
| `AboutScreen.js` | Stack (`ABOUT`) | Branded version card, dataset version/review date, prominent Non-Government Affiliation Disclaimer, privacy & local data practices, sample data notice, official portal button. |

### Visual Assets & Screenshots

- **App Screenshots:** No screenshots are currently stored in this repository.
- **Included Branded Icons (`assets/`):**
  - [assets/icon.png](assets/icon.png) (`1024×1024` launcher icon)
  - [assets/android-icon-foreground.png](assets/android-icon-foreground.png) (Android adaptive icon foreground)
  - [assets/android-icon-monochrome.png](assets/android-icon-monochrome.png) (Android 13+ monochrome themed icon)
  - [assets/splash-icon.png](assets/splash-icon.png) (splash screen emblem)
  - [assets/favicon.png](assets/favicon.png) (`48×48` web favicon)

---

# 12. Technical Architecture

Kisora follows a layered, offline-first JavaScript architecture with React Context providers wrapping React Navigation v7:

```mermaid
flowchart TB
    Entry["App.js (SafeAreaProvider)"] --> Providers["AppProviders"]

    subgraph Contexts["State & Persistence (src/context/)"]
        Providers --> SettingsCtx["SettingsContext"]
        Providers --> ProfileCtx["ProfileContext"]
        Providers --> SchemesCtx["SchemesContext"]
        Providers --> RemindersCtx["RemindersContext"]
        Providers --> HistoryCtx["HistoryContext"]
    end

    Contexts --> Nav["AppNavigator (Splash -> Onboarding -> Stack + 4 Tabs)"]
    Nav --> Screens["14 Screens (src/screens/)"]
    Screens --> Components["Reusable UI & Scheme Components (src/components/)"]
    Screens --> Hooks["Custom Hooks (src/hooks/)"]
    Hooks --> Services["Modular Services (src/services/)"]

    Services --> Data["Offline Seed Data & i18n (src/data/, src/i18n/)"]
    Services --> Storage["AsyncStorage (@kisora/v1/*)"]
    Services --> Notif["expo-notifications (optional local alerts)"]
    Services --> Utils["Utils (checklist, formatters, urlSecurity)"]
```

- **UI Layer:** Pure React Native components styled dynamically with `useTheme()` tokens (`colors`, `spacing`, `layout`, `radius`, `shadows`, `typography`).
- **State Layer:** Five domain-focused contexts (`Settings`, `Profile`, `Schemes`, `Reminders`, `History`) hydrated from `AsyncStorage` before writes occur.
- **Service Layer:** Single-responsibility modules for scheme catalog/caching, tokenized search, multi-criteria filtering/sorting, bookmarks, 4-scheme comparisons, eligibility rules, local storage, local notifications, and future HTTPS-only API calls.

---

# 13. Technical Flow

Adapted to the actual implemented user flow in Kisora:

```mermaid
flowchart LR
    Launch["App Launch (SplashScreen)"] --> FirstRun{"Onboarding Done?"}
    FirstRun -- No --> Onboard["Onboarding (Language + 3 Feature Slides)"]
    Onboard --> Home["Home / Schemes Directory"]
    FirstRun -- Yes --> Home

    Home --> Input["User Input (Search, Filters, Farm Profile)"]
    Input --> Process["Local Processing (searchService, filterService, eligibilityEngine)"]
    Process --> Details["Scheme Details (Benefits, Rules, Docs, Steps, Verified Links)"]
    Details --> Compare["Compare (up to 4 schemes side by side)"]
    Details --> Guide["Application Guide (Prepared / Pending / N/A + Steps + Notes)"]
    Compare --> Guide
    Guide --> Portal["External Official Portal (.gov.in / .nic.in HTTPS only)"]

    Details -. logs .-> Record["Local Records (Saved Schemes, Reminders, Decision History)"]
    Process -. logs .-> Record
    Compare -. logs .-> Record
    Guide -. logs .-> Record
```

---

# 14. Technologies Used

Verified directly from `package.json`, `app.json`, `eas.json`, and project files:

| Category | Technology | Verified Version / Details |
|---|---|---|
| **Runtime / Framework** | React Native / Expo | `react-native@0.88.2`, `expo@~58.1.5` (SDK 58) |
| **UI Library** | React / React DOM / React Native Web | `react@19.3.0`, `react-dom@19.3.0`, `react-native-web@^0.21.4` |
| **Language** | JavaScript (`.js`, `.mjs` tests) | No TypeScript, Dart, or Flutter |
| **Navigation** | React Navigation v7 | `@react-navigation/native@^7.5.5`, `native-stack@^7.22.0`, `bottom-tabs@^7.24.0` |
| **Screen & Safe Area** | React Native Screens & Safe Area Context | `react-native-screens@~4.31.0`, `react-native-safe-area-context@~5.11.1` |
| **Local Storage / Database** | AsyncStorage | `@react-native-async-storage/async-storage@2.2.0` (`@kisora/v1/*` keys; no remote database) |
| **Notifications** | Expo Notifications | `expo-notifications@~58.1.12` (local reminders only; Android channel `kisora-reminders`) |
| **Fonts / Splash / Status** | Expo Font, Splash Screen, Status Bar | `expo-font@~58.0.12`, `expo-splash-screen@~58.0.16`, `expo-status-bar@~58.0.6` |
| **Icons** | Expo Vector Icons | `@expo/vector-icons@^15.0.2` (`Ionicons`) |
| **APIs / Backend** | None connected | Hardened HTTPS-only fetch wrapper ready in `src/services/api.js` |
| **Testing** | Node built-in test runner | `node --test tests/kisora.test.mjs` |
| **Build Tooling** | Expo EAS Build (configured) | `eas.json` profiles; `projectId` linked in `app.json` |
| **Version Control** | Git & GitHub | Branch `main` → `origin` (`https://github.com/swathika26j24-arch/Farmer.git`) |

---

# 15. Project Folder Structure

Actual files and folders in `e:\Farmer\Kisora` (excluding `node_modules/`, `.git/`, `.expo/`, and generated `dist/`):

```text
Kisora/
├── App.js
├── index.js
├── app.json
├── eas.json
├── jsconfig.json
├── package.json
├── package-lock.json
├── .gitignore
├── AGENTS.md
├── LICENSE
├── README.md
├── assets/
│   ├── android-icon-foreground.png
│   ├── android-icon-monochrome.png
│   ├── favicon.png
│   ├── icon.png
│   ├── splash-icon.png
│   ├── fonts/.gitkeep
│   └── images/.gitkeep
├── tests/
│   └── kisora.test.mjs
└── src/
    ├── assets/index.js
    ├── components/
    │   ├── index.js
    │   ├── common/
    │   │   ├── EmptyState.js
    │   │   ├── ScreenContainer.js
    │   │   ├── SearchBar.js
    │   │   └── SectionHeader.js
    │   ├── schemes/
    │   │   ├── CompareTray.js
    │   │   ├── DataSourceBanner.js
    │   │   ├── FilterChips.js
    │   │   ├── SchemeCard.js
    │   │   └── StatusBadge.js
    │   └── ui/
    │       ├── AppHeader.js
    │       ├── Button.js
    │       ├── Card.js
    │       └── Input.js
    ├── constants/
    │   ├── config.js
    │   ├── index.js
    │   ├── routes.js
    │   └── storageKeys.js
    ├── context/
    │   ├── AppProviders.js
    │   ├── HistoryContext.js
    │   ├── ProfileContext.js
    │   ├── RemindersContext.js
    │   ├── SchemesContext.js
    │   ├── SettingsContext.js
    │   └── index.js
    ├── data/
    │   ├── faqs.js
    │   ├── index.js
    │   ├── options.js
    │   ├── resources.js
    │   └── schemes.js
    ├── hooks/
    │   ├── index.js
    │   ├── useCompare.js
    │   ├── useEligibility.js
    │   ├── useHistory.js
    │   ├── useProfile.js
    │   ├── useReminders.js
    │   ├── useSavedSchemes.js
    │   ├── useSchemes.js
    │   ├── useSettings.js
    │   ├── useTheme.js
    │   └── useTranslation.js
    ├── i18n/
    │   ├── en.js
    │   ├── index.js
    │   └── ta.js
    ├── navigation/
    │   ├── AppNavigator.js
    │   ├── MainTabNavigator.js
    │   └── index.js
    ├── screens/
    │   ├── AboutScreen.js
    │   ├── ApplicationGuideScreen.js
    │   ├── CompareScreen.js
    │   ├── EligibilityScreen.js
    │   ├── HelpScreen.js
    │   ├── HistoryScreen.js
    │   ├── HomeScreen.js
    │   ├── OnboardingScreen.js
    │   ├── ProfileScreen.js
    │   ├── SavedSchemesScreen.js
    │   ├── SchemeDetailsScreen.js
    │   ├── SchemesScreen.js
    │   ├── SettingsScreen.js
    │   ├── SplashScreen.js
    │   └── index.js
    ├── services/
    │   ├── api.js
    │   ├── bookmarkService.js
    │   ├── comparisonService.js
    │   ├── eligibilityEngine.js
    │   ├── filterService.js
    │   ├── index.js
    │   ├── notificationService.js
    │   ├── schemeService.js
    │   ├── searchService.js
    │   └── storageService.js
    ├── theme/
    │   ├── colors.js
    │   ├── index.js
    │   ├── shadows.js
    │   ├── spacing.js
    │   ├── theme.js
    │   └── typography.js
    └── utils/
        ├── checklist.js
        ├── formatters.js
        ├── helpers.js
        ├── index.js
        └── urlSecurity.js
```

---

# 16. Installation and Setup Instructions

### Prerequisites
- Node.js `>= 20` (tested on `v24.12.0`)
- npm `>= 10`
- Expo Go app on a phone **or** an Android emulator / iOS simulator (macOS for iOS)

### Setup Steps
```powershell
git clone https://github.com/swathika26j24-arch/Farmer.git
cd Farmer
npm install
```

*(If working inside the local workspace directory: `cd e:\Farmer\Kisora` then `npm install`.)*

No `.env` file or API keys are required to run Kisora offline. The optional `EXPO_PUBLIC_API_URL` variable is reserved for future HTTPS backend integration.

---

# 17. How to Run the Application

```powershell
npm start          # Start Expo dev server (scan QR code in Expo Go)
npm run android    # Open on Android emulator or connected device
npm run ios        # Open on iOS simulator (macOS)
npm run web        # Start Expo web preview (react-native-web)
```

---

# 18. APK Build and Installation Instructions

> **Current Status:** No `.apk` or `.aab` file is built or committed in this repository. Build configuration is ready in `app.json` and `eas.json` with EAS `projectId` `fde6ee4c-15d6-4ea1-9ae1-f0844dbf8ad2`.

### Android Permissions Configured (`app.json`)
- **Allowed:** `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `VIBRATE` (for optional local reminders).
- **Explicitly blocked:** `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `CAMERA`, `RECORD_AUDIO`, `READ_CONTACTS`, `READ_SMS`.

### Build Profiles (`eas.json`)
| Profile | Artifact | Command |
|---|---|---|
| `preview` | Standalone sideloadable APK | `npm run build:preview` |
| `production-apk` | Release APK | `npm run build:apk` |
| `production` | Google Play App Bundle (`.aab`) | `npm run build:aab` |
| `development` | Internal dev-client APK | `eas build --platform android --profile development` |

### Build & Install Steps
```powershell
npm install -g eas-cli     # once, if not installed globally
eas login                  # authenticate with your Expo account
npm run build:preview      # build standalone Android APK in the cloud
```

Once the EAS build finishes:
1. Download the generated `.apk` from the EAS build URL printed by the CLI.
2. Transfer it to an Android device (or open the link directly on the phone).
3. Allow installation from your browser/file manager if prompted, then install **Kisora** (`com.kisora.farmer`).

---

# 19. Testing and Validation

Only actually executed and verified checks are reported below:

| Check | Command | Verified Result |
|---|---|---|
| **Automated Unit Tests** | `npm test` (`node --test tests/kisora.test.mjs`) | **`11 / 11` passing (`0` failed)** |
| **Static Codebase Audit** | Node audit script (`src/`, `App.js`, `index.js`) | `0` broken relative imports, `0` unregistered `ROUTES`, `0` invalid `Ionicons` names, `0` no-op button handlers, `0` unused named imports, `0` web-only HTML/TS/Dart files, **`118 / 118`** English/Tamil key parity |
| **Expo Config Validation** | `npx expo config --type public` | Exited `0` — valid SDK 58 config (`com.kisora.farmer`, icons, permissions, plugins) |
| **Android Bundle Export** | `npx expo export --platform android` | Exited `0` — `1081` modules (`2.8MB` Hermes bytecode), `36` assets resolved *(verified at commit `856b182`)* |
| **iOS Bundle Export** | `npx expo export --platform ios` | Exited `0` — `1084` modules (`2.8MB` Hermes bytecode), `35` assets resolved *(verified at commit `856b182`)* |

**What `tests/kisora.test.mjs` covers:** dataset completeness & `SAMPLE DATA` labeling, official resources/FAQs/disclaimer, unique `ROUTES` & `STORAGE_KEYS`, `searchService`, `filterService` & sorting, `eligibilityEngine` & non-guarantee disclaimer, 3-state `checklist.js` (including legacy migration & `N/A` exclusion), `en`/`ta` key parity & fallback, `formatters.js` edge cases, and HTTPS `.gov.in`/`.nic.in` URL + phone validation rules.

**Not verified in this environment:** interactive tapping on a physical device or emulator, live OS notification delivery, `AsyncStorage` persistence across an actual app kill/relaunch, and cloud EAS APK build execution.

---

# 20. Future Enhancements

These features are **planned** and **not yet implemented**:

- **Live Government Data Sync:** Connect `src/services/api.js` (already HTTPS-enforced) to a verified backend service for real-time scheme updates, deadlines, and notifications.
- **Full Tamil (and Additional Regional Language) Content:** Translate scheme descriptions, benefits, documents, steps, FAQs, glossary, and remaining English labels (including planned Hindi support listed as `"Coming soon"` in `src/data/options.js`).
- **Verified Official Dataset Expansion:** Replace `SAMPLE DATA` records with reviewed, state-wise official datasets and automated link-health checks.
- **Real Screenshots & Visual Docs:** Capture and commit device screenshots once tested on Android/iOS hardware.
- **Encrypted Backup / Export:** Allow optional local JSON backup/restore of saved checklists and reminders.
- **Release APK & Play Store Signing:** Execute and verify EAS cloud builds (`preview`, `production-apk`, `production`).

---

# 21. Project Benefits

- **Clarity for Applicants:** Breaks dense agricultural scheme details into predictable benefits, rules, document statuses, and numbered steps.
- **Better Comparisons:** Lets users inspect up to 4 schemes side by side with difference highlighting before visiting an office or portal.
- **Offline Usability:** Works without continuous internet access for browsing bundled/cached schemes, checking estimates, and preparing documents.
- **Decision & Learning Retention:** Keeps a searchable local trail of viewed schemes, eligibility checks, comparisons, saved bookmarks, notes, and reminders.
- **Privacy by Design:** Zero login, minimal Android permissions, strict official-domain link validation, and full user control over local data.
- **Maintainable Modular Codebase:** Clean separation of data, theme, i18n, hooks, contexts, services, and reusable accessible components makes future expansion straightforward.

---

# 22. Conclusion

**Kisora** (*Farmers Benefits*) delivers a modular, offline-first, JavaScript-based React Native & Expo mobile application designed around **"Simplifying Farmer Benefits, Step by Step."** All 14 screens, core services, English/Tamil UI dictionaries, local persistence, comparison tools, 3-state checklists, optional local reminders, security/accessibility protections, automated unit tests, and Expo/EAS Android configuration are in place. Building the cloud APK artifact and replacing the clearly labeled sample dataset with live verified government data remain the key next steps toward production release.
