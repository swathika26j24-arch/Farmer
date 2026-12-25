import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks';

export function FilterChips({ options, selectedId, onSelect, style }) {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { gap: spacing.xs + 2, paddingVertical: spacing.xs },
        style,
      ]}
    >
      {options.map((opt) => {
        const active = opt.id === selectedId;
        const textColor = active ? colors.textOnPrimary : colors.textSecondary;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${opt.label}${opt.count !== undefined ? `, ${opt.count} items` : ''}`}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.surface,
                borderColor: active ? colors.primary : colors.border,
                borderRadius: radius.full,
                paddingHorizontal: spacing.md - 2,
                paddingVertical: spacing.xs + 3,
              },
            ]}
          >
            {opt.icon ? (
              <Ionicons
                name={opt.icon}
                size={14}
                color={textColor}
                style={{ marginRight: 5 }}
              />
            ) : null}
            <Text
              style={{
                fontSize: typography.sizes.sm,
                fontWeight: active ? typography.weights.semibold : typography.weights.medium,
                color: textColor,
              }}
            >
              {opt.label}
              {opt.count !== undefined ? ` (${opt.count})` : ''}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
});
