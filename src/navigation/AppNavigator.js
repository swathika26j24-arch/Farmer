import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { ROUTES } from '../constants';
import { useSettings } from '../hooks';
import {
  ApplicationGuideScreen,
  CompareScreen,
  EligibilityScreen,
  HelpScreen,
  HistoryScreen,
  SchemeDetailsScreen,
  SettingsScreen,
} from '../screens';
import { MainTabNavigator } from './MainTabNavigator';

const Stack = createNativeStackNavigator();

export function AppNavigator() {
  const { isDark, themeColors } = useSettings();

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
            options={{ title: 'Scheme Details' }}
          />
          <Stack.Screen
            name={ROUTES.ELIGIBILITY}
            component={EligibilityScreen}
            options={{ title: 'Eligibility Check' }}
          />
          <Stack.Screen
            name={ROUTES.COMPARE}
            component={CompareScreen}
            options={{ title: 'Compare Schemes' }}
          />
          <Stack.Screen
            name={ROUTES.APPLICATION_GUIDE}
            component={ApplicationGuideScreen}
            options={{ title: 'Application Guide' }}
          />
          <Stack.Screen
            name={ROUTES.HISTORY}
            component={HistoryScreen}
            options={{ title: 'History' }}
          />
          <Stack.Screen
            name={ROUTES.SETTINGS}
            component={SettingsScreen}
            options={{ title: 'Settings' }}
          />
          <Stack.Screen
            name={ROUTES.HELP}
            component={HelpScreen}
            options={{ title: 'Help & FAQs' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
