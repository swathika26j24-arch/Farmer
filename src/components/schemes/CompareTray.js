import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../hooks';
import { radius, spacing, typography } from '../../theme';

export function CompareTray({ count, max = 4, onCompare, onClear }) {
  const { themeColors } = useSettings();
  if (count === 0) return null;

  return (
    <View
      style={[
        styles.tray,
        {
          backgroundColor: themeColors.primaryDark,
        },
      ]}
    >
      <View style={styles.left}>
        <Ionicons name="git-compare-outline" size={18} color={themeColors.white} />
        <Text style={[styles.text, { color: themeColors.white }]}>
          {count}/{max} selected for compare
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel="Clear comparison selection"
          hitSlop={8}
          style={styles.clearBtn}
        >
          <Text style={[styles.clearText, { color: themeColors.white }]}>Clear</Text>
        </Pressable>
        <Pressable
          onPress={onCompare}
          disabled={count < 2}
          accessibilityRole="button"
          accessibilityState={{ disabled: count < 2 }}
          accessibilityLabel={`Compare ${count} selected schemes`}
          style={[
            styles.goBtn,
            {
              backgroundColor: count >= 2 ? themeColors.white : 'rgba(255,255,255,0.35)',
            },
          ]}
        >
          <Text style={[styles.goText, { color: themeColors.primaryDark }]}>Compare</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tray: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flexShrink: 1,
  },
  text: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  clearBtn: {
    paddingHorizontal: spacing.xs,
  },
  clearText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    opacity: 0.9,
  },
  goBtn: {
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  goText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
});
