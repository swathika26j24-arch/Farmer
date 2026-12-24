import { StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../../hooks';
import { radius, spacing, typography } from '../../theme';

export function StatusBadge({ label, tone = 'neutral', style }) {
  const { themeColors } = useSettings();

  const palette = {
    success: { bg: themeColors.successLight, text: themeColors.success },
    warning: { bg: themeColors.warningLight, text: themeColors.warning },
    error: { bg: themeColors.errorLight, text: themeColors.error },
    info: { bg: themeColors.infoLight, text: themeColors.info },
    primary: { bg: themeColors.primaryLight, text: themeColors.primary },
    neutral: { bg: themeColors.surfaceMuted, text: themeColors.textSecondary },
  };

  const chosen = palette[tone] || palette.neutral;

  return (
    <View style={[styles.badge, { backgroundColor: chosen.bg }, style]}>
      <Text style={[styles.text, { color: chosen.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
});
