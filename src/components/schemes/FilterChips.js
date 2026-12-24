import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useSettings } from '../../hooks';
import { radius, spacing, typography } from '../../theme';

export function FilterChips({ options, selectedId, onSelect, style }) {
  const { themeColors } = useSettings();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.container, style]}
    >
      {options.map((opt) => {
        const active = opt.id === selectedId;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? themeColors.primary : themeColors.surface,
                borderColor: active ? themeColors.primary : themeColors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: active ? themeColors.white : themeColors.textSecondary },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs + 2,
    paddingVertical: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});
