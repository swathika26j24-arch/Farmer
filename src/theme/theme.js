import { darkColors, lightColors } from './colors';
import { shadows } from './shadows';
import { layout, radius, spacing } from './spacing';
import { typography } from './typography';

export function createTheme(isDark = false) {
  return {
    isDark,
    colors: isDark ? darkColors : lightColors,
    spacing,
    layout,
    radius,
    typography,
    shadows,
  };
}

export const lightTheme = createTheme(false);
export const darkTheme = createTheme(true);
