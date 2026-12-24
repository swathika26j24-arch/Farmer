import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks';
import { Card } from '../ui/Card';
import { StatusBadge } from './StatusBadge';

const ELIGIBILITY_META = {
  eligible: { label: 'Eligible', tone: 'success' },
  partial: { label: 'Check details', tone: 'warning' },
  not_eligible: { label: 'Not a match', tone: 'error' },
};

export function SchemeCard({
  scheme,
  onPress,
  isSaved = false,
  onToggleSave,
  inCompare = false,
  onToggleCompare,
  eligibilityStatus,
  compact = false,
}) {
  const { colors, radius, spacing, typography } = useTheme();
  const eligMeta = eligibilityStatus ? ELIGIBILITY_META[eligibilityStatus] : null;

  return (
    <Card
      onPress={onPress}
      variant="elevated"
      style={{
        marginBottom: spacing.sm + 4,
        borderColor: inCompare ? colors.primary : colors.border,
        borderWidth: inCompare ? 1.5 : 1,
      }}
    >
      <View style={[styles.topRow, { marginBottom: spacing.xs + 2 }]}>
        <View style={[styles.badges, { gap: spacing.xs + 2 }]}>
          <StatusBadge
            label={scheme.level === 'central' ? 'Central' : scheme.states[0] || 'State'}
            tone="info"
          />
          {eligMeta ? <StatusBadge label={eligMeta.label} tone={eligMeta.tone} /> : null}
        </View>
        {onToggleSave ? (
          <Pressable onPress={onToggleSave} hitSlop={10}>
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isSaved ? colors.primary : colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      <Text
        style={[
          typography.textVariants.subheading,
          { color: colors.text, marginBottom: spacing.xs },
        ]}
        numberOfLines={2}
      >
        {scheme.title}
      </Text>

      {!compact ? (
        <Text
          style={[
            typography.textVariants.body,
            { color: colors.textSecondary, marginBottom: spacing.sm },
          ]}
          numberOfLines={2}
        >
          {scheme.summary}
        </Text>
      ) : null}

      <View style={[styles.footer, { marginTop: spacing.xs }]}>
        <View style={styles.amountRow}>
          <Ionicons name="sparkles-outline" size={14} color={colors.secondary} />
          <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
            {scheme.amountHighlight}
          </Text>
        </View>

        {onToggleCompare ? (
          <Pressable
            onPress={onToggleCompare}
            hitSlop={8}
            style={[
              styles.compareBtn,
              {
                backgroundColor: inCompare ? colors.primaryLight : colors.creamDeep,
                borderColor: inCompare ? colors.primary : colors.border,
                borderRadius: radius.full,
                paddingHorizontal: spacing.sm,
              },
            ]}
          >
            <Ionicons
              name={inCompare ? 'checkmark-circle' : 'git-compare-outline'}
              size={14}
              color={inCompare ? colors.primary : colors.textSecondary}
            />
            <Text
              style={[
                {
                  fontSize: typography.sizes.xs,
                  fontWeight: typography.weights.semibold,
                  color: inCompare ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              {inCompare ? 'Selected' : 'Compare'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    borderWidth: 1,
  },
});
