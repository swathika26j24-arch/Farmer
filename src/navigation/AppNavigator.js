import { useState } from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { ROUTES } from '../constants';
import { useSettings, useTranslation } from '../hooks';
import {
  AboutScreen,
  ApplicationGuideScreen,
  CompareScreen,
  EligibilityScreen,
  HelpScreen,
  HistoryScreen,
  OnboardingScreen,
  SchemeDetailsScreen,
  SettingsScreen,
  SplashScreen,
} from '../screens';
import { MainTabNavigator } from './MainTabNavigator';

const Stack = createNativeStackNavigator();

export function AppNavigator() {
  const { isDark, themeColors, settings, updateSettings, hydrated } = useSettings();
  const { t } = useTranslation();
  const [splashDone, setSplashDone] = useState(false);

  if (!hydrated || !splashDone) {
    return (
      <SplashScreen
        ready={hydrated}
        onFinish={() => setSplashDone(true)}
      />
    );
  }

  if (!settings.hasCompletedOnboarding) {
    return (
      <OnboardingScreen
        onComplete={() => updateSettings({ hasCompletedOnboarding: true })}
      />
    );
  }

  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: themeColors.primary,
      background: themeColors.background,
      card: themeColors.surface,
      text: themeColors.text,
      border: themeColors.border,
    },
  };

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: themeColors.surface },
            headerTintColor: themeColors.text,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: themeColors.background },
          }}
        >
          <Stack.Screen
            name={ROUTES.MAIN_TABS}
            component={MainTabNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name={ROUTES.SCHEME_DETAILS}
            component={SchemeDetailsScreen}
            options={{ title: t.headers.schemeDetails }}
          />
          <Stack.Screen
            name={ROUTES.ELIGIBILITY}
            component={EligibilityScreen}
            options={{ title: t.headers.eligibility }}
          />
          <Stack.Screen
            name={ROUTES.COMPARE}
            component={CompareScreen}
            options={{ title: t.headers.compare }}
          />
          <Stack.Screen
            name={ROUTES.APPLICATION_GUIDE}
            component={ApplicationGuideScreen}
            options={{ title: t.headers.applicationGuide }}
          />
          <Stack.Screen
            name={ROUTES.HISTORY}
            component={HistoryScreen}
            options={{ title: t.headers.history }}
          />
          <Stack.Screen
            name={ROUTES.SETTINGS}
            component={SettingsScreen}
            options={{ title: t.headers.settings }}
          />
          <Stack.Screen
            name={ROUTES.HELP}
            component={HelpScreen}
            options={{ title: t.headers.help }}
          />
          <Stack.Screen
            name={ROUTES.ABOUT}
            component={AboutScreen}
            options={{ title: t.headers.about }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
