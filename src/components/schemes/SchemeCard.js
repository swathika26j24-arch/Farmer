import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks';
import { Card } from '../ui/Card';
import { StatusBadge } from './StatusBadge';

const ELIGIBILITY_META = {
  eligible: { label: 'Potential Match', tone: 'success' },
  partial: { label: 'Check details', tone: 'warning' },
  not_eligible: { label: 'Low match', tone: 'error' },
};

const CATEGORY_LABELS = {
  subsidy: 'Subsidy',
  insurance: 'Insurance',
  credit: 'Credit',
  irrigation: 'Irrigation',
  equipment: 'Equipment',
  training: 'Advisory',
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
  const categoryLabel = CATEGORY_LABELS[scheme.category] || scheme.category;
  const docCount = scheme.requiredDocuments?.length || 0;
  const stepCount = scheme.applicationSteps?.length || 0;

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
          {!compact && categoryLabel ? (
            <StatusBadge label={categoryLabel} tone="neutral" />
          ) : null}
          {eligMeta ? <StatusBadge label={eligMeta.label} tone={eligMeta.tone} /> : null}
          {!compact && scheme.isSampleData ? (
            <StatusBadge label="Sample" tone="warning" />
          ) : null}
        </View>
        {onToggleSave ? (
          <Pressable
            onPress={onToggleSave}
            accessibilityRole="button"
            accessibilityState={{ selected: isSaved }}
            accessibilityLabel={isSaved ? `Remove ${scheme.shortTitle} from saved schemes` : `Save ${scheme.shortTitle}`}
            hitSlop={10}
          >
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

      {!compact ? (
        <View
          style={[
            styles.metaStrip,
            {
              backgroundColor: colors.creamSoft,
              borderColor: colors.border,
              borderRadius: radius.sm,
              paddingHorizontal: spacing.sm,
              paddingVertical: 5,
              marginBottom: spacing.sm,
            },
          ]}
        >
          <View style={styles.metaItem}>
            <Ionicons name="document-text-outline" size={13} color={colors.textMuted} />
            <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
              {docCount} docs
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="list-outline" size={13} color={colors.textMuted} />
            <Text style={[typography.textVariants.caption, { color: colors.textSecondary }]}>
              {stepCount} steps
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text
              style={[
                typography.textVariants.caption,
                { color: colors.primary, fontWeight: typography.weights.semibold },
              ]}
            >
              Details
            </Text>
            <Ionicons name="chevron-forward" size={13} color={colors.primary} />
          </View>
        </View>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.amountRow}>
          <Ionicons name="sparkles-outline" size={14} color={colors.secondary} />
          <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
            {scheme.amountHighlight}
          </Text>
        </View>

        {onToggleCompare ? (
          <Pressable
            onPress={onToggleCompare}
            accessibilityRole="button"
            accessibilityState={{ selected: inCompare }}
            accessibilityLabel={inCompare ? `Remove ${scheme.shortTitle} from comparison` : `Add ${scheme.shortTitle} to comparison`}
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
              style={{
                fontSize: typography.sizes.xs,
                fontWeight: typography.weights.semibold,
                color: inCompare ? colors.primary : colors.textSecondary,
              }}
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
    alignItems: 'flex-start',
    gap: 8,
  },
  badges: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
