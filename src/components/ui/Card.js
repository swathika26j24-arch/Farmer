import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../hooks';

/**
 * Reusable themed Card for crisp white, warm cream, outlined, or forest green containers.
 * variants: 'elevated' | 'cream' | 'outlined' | 'accent'
 * padding: 'none' | 'sm' | 'md' | 'lg'
 */
export function Card({
  children,
  variant = 'elevated',
  padding = 'md',
  onPress,
  style,
}) {
  const { colors, radius, shadows, spacing } = useTheme();

  const paddingMap = {
    none: 0,
    sm: spacing.sm + 4,
    md: spacing.md,
    lg: spacing.lg,
  };

  const variantMap = {
    elevated: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      ...shadows.sm,
    },
    cream: {
      backgroundColor: colors.creamDeep,
      borderColor: colors.border,
      borderWidth: 1,
      ...shadows.none,
    },
    outlined: {
      backgroundColor: colors.surface,
      borderColor: colors.borderStrong,
      borderWidth: 1,
      ...shadows.none,
    },
    accent: {
      backgroundColor: colors.primaryDark,
      borderColor: colors.primaryDark,
      borderWidth: 1,
      ...shadows.md,
    },
  };

  const v = variantMap[variant] || variantMap.elevated;
  const pad = paddingMap[padding] ?? spacing.md;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.base,
          v,
          { borderRadius: radius.lg, padding: pad, opacity: pressed ? 0.92 : 1 },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.base, v, { borderRadius: radius.lg, padding: pad }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
