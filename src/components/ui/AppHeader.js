import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks';

/**
 * Reusable themed screen Header.
 * variants: 'surface' (white) | 'cream' | 'green' (forest green banner)
 */
export function AppHeader({
  title,
  subtitle,
  onBack,
  rightIcon,
  onRightPress,
  rightElement,
  variant = 'surface',
  style,
}) {
  const { colors, layout, radius, spacing, typography } = useTheme();

  const isGreen = variant === 'green';
  const bg = isGreen
    ? colors.primaryDark
    : variant === 'cream'
      ? colors.cream
      : colors.surface;
  const fg = isGreen ? colors.white : colors.text;
  const subFg = isGreen ? 'rgba(255,255,255,0.82)' : colors.textSecondary;
  const borderColor = isGreen ? 'transparent' : colors.border;

  return (
    <View
      style={[
        styles.container,
        {
          minHeight: layout.headerHeight,
          backgroundColor: bg,
          borderBottomColor: borderColor,
          borderBottomWidth: isGreen ? 0 : StyleSheet.hairlineWidth,
          paddingHorizontal: layout.screenPadding,
          paddingVertical: spacing.sm + 2,
        },
        style,
      ]}
    >
      <View style={styles.left}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
            style={[
              styles.iconBtn,
              {
                borderRadius: radius.full,
                backgroundColor: isGreen ? 'rgba(255,255,255,0.14)' : colors.creamDeep,
                marginRight: spacing.sm + 2,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={20} color={fg} />
          </Pressable>
        ) : null}

        <View style={styles.textBlock}>
          <Text
            style={[typography.textVariants.heading, { color: fg }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[typography.textVariants.caption, { color: subFg, marginTop: 2 }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {rightElement ? (
        rightElement
      ) : rightIcon && onRightPress ? (
        <Pressable
          onPress={onRightPress}
          accessibilityRole="button"
          accessibilityLabel={`Action for ${title}`}
          hitSlop={10}
          style={[
            styles.iconBtn,
            {
              borderRadius: radius.full,
              backgroundColor: isGreen ? 'rgba(255,255,255,0.14)' : colors.primaryLight,
            },
          ]}
        >
          <Ionicons
            name={rightIcon}
            size={20}
            color={isGreen ? colors.white : colors.primary}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textBlock: {
    flex: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
