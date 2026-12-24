import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { STORAGE_KEYS } from '../constants';
import { readStorageJSON, writeStorageJSON } from '../services';
import { createTheme } from '../theme';

const DEFAULT_SETTINGS = {
  language: 'en',
  themeMode: 'system',
  notificationsEnabled: true,
  offlineCacheEnabled: true,
  hasCompletedOnboarding: false,
};

export const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    readStorageJSON(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS).then((saved) => {
      if (mounted) {
        setSettings({ ...DEFAULT_SETTINGS, ...(saved || {}) });
        setHydrated(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeStorageJSON(STORAGE_KEYS.SETTINGS, settings);
    }
  }, [settings, hydrated]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const isDark =
    settings.themeMode === 'dark' ||
    (settings.themeMode === 'system' && systemScheme === 'dark');

  const theme = useMemo(() => createTheme(isDark), [isDark]);
  const themeColors = theme.colors;

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      isDark,
      theme,
      themeColors,
      hydrated,
    }),
    [settings, updateSettings, resetSettings, isDark, theme, themeColors, hydrated]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
