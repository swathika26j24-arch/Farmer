import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../hooks';

export function SectionHeader({ title, subtitle, actionLabel, onAction, style }) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.row, { marginBottom: spacing.sm + 2 }, style]}>
      <View style={styles.textBlock}>
        <Text style={[typography.textVariants.heading, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[typography.textVariants.caption, { color: colors.textMuted, marginTop: 2 }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[typography.textVariants.label, { color: colors.primary }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  textBlock: {
    flex: 1,
  },
});
