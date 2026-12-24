import { useSettings } from './useSettings';

/**
 * Returns the full active theme object:
 * { isDark, colors, spacing, layout, radius, typography, shadows }
 */
export function useTheme() {
  const { theme } = useSettings();
  return theme;
}
