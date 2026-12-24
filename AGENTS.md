This is **Kisora**, a React Native mobile application using **Expo** and **JavaScript**.

## Tech Constraints

- Use **JavaScript (`.js`) only** — do not add TypeScript (`.ts`/`.tsx` or `tsconfig.json`).
- Do not use Flutter, Dart, or web-only React elements (`div`, `span`, CSS files, etc.).
- Use **React Navigation** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`) inside `src/navigation/` with `App.js` as the root component. Do not switch to Expo Router unless explicitly asked.

## Expo Commands

```bash
npx expo install <package>  # Always prefer over npm install for Expo-compatible versions
npx expo start              # Start the dev server
npx expo-doctor             # Diagnose dependency and config issues
npx expo install --fix      # Fix incompatible package versions
```

## Project Layout

- `App.js`: Root provider setup (`SafeAreaProvider`, `AppProvider`, `StatusBar`, `AppNavigator`).
- `src/components/`: Reusable UI components.
- `src/constants/`: `APP_CONFIG`, `ROUTES`, and shared constants.
- `src/context/`: React Context state providers.
- `src/hooks/`: Custom React hooks.
- `src/navigation/`: Stack and tab navigators.
- `src/screens/`: Screen components.
- `src/services/`: API and storage helpers.
- `src/theme/`: Design tokens (`colors`, `spacing`, `radius`, `typography`).
- `src/utils/`: Pure helper utilities.
- `assets/`: App icons, splash, `images/`, and `fonts/`.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated via Expo CNG. Configure native behavior in `app.json` and config plugins.
- Check installed `expo` major version in `package.json` before relying on Expo APIs.
