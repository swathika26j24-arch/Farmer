import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks';

/**
 * Reusable themed Button supporting green, white, and cream variants.
 * variants: 'primary' | 'cream' | 'secondary' | 'outline' | 'ghost' | 'danger'
 * sizes: 'sm' | 'md' | 'lg'
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
}) {
  const { colors, layout, radius, spacing, typography, shadows } = useTheme();

  const variantMap = {
    primary: {
      bg: colors.primary,
      border: colors.primary,
      text: colors.textOnPrimary,
      shadow: shadows.sm,
    },
    cream: {
      bg: colors.creamDeep,
      border: colors.border,
      text: colors.primary,
      shadow: shadows.none,
    },
    secondary: {
      bg: colors.surface,
      border: colors.border,
      text: colors.text,
      shadow: shadows.sm,
    },
    outline: {
      bg: 'transparent',
      border: colors.primary,
      text: colors.primary,
      shadow: shadows.none,
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      text: colors.primary,
      shadow: shadows.none,
    },
    danger: {
      bg: colors.error,
      border: colors.error,
      text: colors.white,
      shadow: shadows.sm,
    },
  };

  const sizeMap = {
    sm: {
      minHeight: layout.buttonHeightSm,
      paddingHorizontal: spacing.md - 4,
      paddingVertical: spacing.xs + 2,
      fontSize: typography.sizes.sm,
      iconSize: layout.iconSm,
    },
    md: {
      minHeight: layout.buttonHeight,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm + 2,
      fontSize: typography.sizes.md,
      iconSize: 18,
    },
    lg: {
      minHeight: layout.buttonHeightLg,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md - 2,
      fontSize: typography.sizes.md,
      iconSize: layout.iconMd,
    },
  };

  const v = variantMap[variant] || variantMap.primary;
  const s = sizeMap[size] || sizeMap.md;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        v.shadow,
        {
          minHeight: s.minHeight,
          paddingHorizontal: s.paddingHorizontal,
          paddingVertical: s.paddingVertical,
          borderRadius: radius.md,
          backgroundColor: v.bg,
          borderColor: v.border,
          borderWidth: variant === 'ghost' ? 0 : 1,
          width: fullWidth ? '100%' : undefined,
          opacity: isDisabled ? 0.55 : pressed ? 0.86 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.99 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} style={styles.leftIcon} />
      ) : icon ? (
        <Ionicons name={icon} size={s.iconSize} color={v.text} style={styles.leftIcon} />
      ) : null}

      <Text
        style={[
          styles.label,
          { color: v.text, fontSize: s.fontSize, fontWeight: typography.weights.semibold },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {title}
      </Text>

      {iconRight && !loading ? (
        <Ionicons name={iconRight} size={s.iconSize} color={v.text} style={styles.rightIcon} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIcon: {
    marginRight: 6,
  },
  rightIcon: {
    marginLeft: 6,
  },
  label: {
    textAlign: 'center',
  },
});
