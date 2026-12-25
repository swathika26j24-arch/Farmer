import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSchemes, useTheme } from '../../hooks';
import { DATA_SOURCE } from '../../services';
import { formatDate, formatRelativeTime } from '../../utils';
import { Card } from '../ui/Card';
import { StatusBadge } from './StatusBadge';

/**
 * Displays offline data source distinction (Bundled vs Cached Locally),
 * verification/review date, and optional cache refresh button.
 */
export function DataSourceBanner({ showRefresh = false, style }) {
  const { colors, spacing, typography } = useTheme();
  const { catalogMeta, catalogSource, catalogCachedAt, refreshCatalogCache } = useSchemes();

  const isCached = catalogSource === DATA_SOURCE.CACHED;

  return (
    <Card
      variant="cream"
      padding="sm"
      style={[
        {
          backgroundColor: isCached ? colors.creamDeep : colors.secondaryLight,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.badges}>
          <StatusBadge
            label={isCached ? 'Cached Offline' : 'Bundled Data'}
            tone={isCached ? 'info' : 'primary'}
          />
          {catalogMeta?.isSampleData ? (
            <StatusBadge label="SAMPLE DATA" tone="warning" />
          ) : null}
        </View>
        {showRefresh ? (
          <Pressable
            onPress={refreshCatalogCache}
            hitSlop={8}
            style={styles.refreshBtn}
          >
            <Ionicons name="refresh-outline" size={14} color={colors.primary} />
            <Text
              style={[
                typography.textVariants.caption,
                { color: colors.primary, fontWeight: typography.weights.bold },
              ]}
            >
              Sync
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Text
        style={[
          typography.textVariants.caption,
          { color: colors.textSecondary, marginTop: spacing.xs + 1, lineHeight: 17 },
        ]}
      >
        Reviewed {formatDate(catalogMeta?.lastReviewed)}
        {isCached && catalogCachedAt
          ? ` · Cached ${formatRelativeTime(catalogCachedAt)} on device`
          : ' · Loaded from app bundle'}
        {' — verify live rules on official portals.'}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
});
