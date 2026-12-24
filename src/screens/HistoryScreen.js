import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, FilterChips, ScreenContainer, StatusBadge } from '../components';
import { ROUTES } from '../constants';
import { useHistory, useTheme, useTranslation } from '../hooks';
import { formatDate, formatRelativeTime } from '../utils';

const HISTORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'view', label: 'Viewed' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'compare', label: 'Compare' },
  { id: 'guide', label: 'Guide Progress' },
];

const TYPE_META = {
  view: { icon: 'eye-outline', label: 'Viewed', tone: 'info' },
  eligibility: { icon: 'shield-checkmark-outline', label: 'Eligibility Check', tone: 'success' },
  compare: { icon: 'git-compare-outline', label: 'Comparison', tone: 'warning' },
  guide: { icon: 'list-circle-outline', label: 'Guide Progress', tone: 'primary' },
};

export function HistoryScreen({ navigation }) {
  const { colors, layout, radius, spacing, typography } = useTheme();
  const { t } = useTranslation();
  const {
    entries,
    removeHistoryEntry,
    restoreHistoryEntry,
    clearHistoryByType,
    clearHistory,
  } = useHistory();

  const [filter, setFilter] = useState('all');
  const [lastDeleted, setLastDeleted] = useState(null);

  const counts = useMemo(() => {
    const map = { view: 0, eligibility: 0, compare: 0, guide: 0 };
    for (const e of entries) {
      if (map[e.type] !== undefined) map[e.type] += 1;
    }
    return map;
  }, [entries]);

  const filterOptions = useMemo(
    () => [
      { id: 'all', label: t.history.all, count: entries.length },
      { id: 'view', label: t.history.viewed, count: counts.view },
      { id: 'eligibility', label: t.history.eligibility, count: counts.eligibility },
      { id: 'compare', label: t.history.compare, count: counts.compare },
      { id: 'guide', label: t.history.guides, count: counts.guide },
    ],
    [entries.length, counts, t]
  );

  const filtered = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.type === filter)),
    [entries, filter]
  );

  const handleOpenEntry = useCallback(
    (entry) => {
      if (entry.type === 'compare' && entry.schemeIds?.length >= 2) {
        navigation.navigate(ROUTES.COMPARE, { schemeIds: entry.schemeIds });
        return;
      }
      if (entry.type === 'guide' && entry.schemeIds?.[0]) {
        navigation.navigate(ROUTES.APPLICATION_GUIDE, { schemeId: entry.schemeIds[0] });
        return;
      }
      if (entry.type === 'eligibility') {
        navigation.navigate(ROUTES.ELIGIBILITY, { schemeId: entry.schemeIds?.[0] });
        return;
      }
      if (entry.schemeIds?.[0]) {
        navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: entry.schemeIds[0] });
      }
    },
    [navigation]
  );

  const handleDeleteEntry = useCallback(
    (entry) => {
      removeHistoryEntry(entry.id);
      setLastDeleted(entry);
    },
    [removeHistoryEntry]
  );

  const handleUndoDelete = useCallback(() => {
    if (!lastDeleted) return;
    restoreHistoryEntry(lastDeleted);
    setLastDeleted(null);
  }, [lastDeleted, restoreHistoryEntry]);

  const confirmClearFiltered = useCallback(() => {
    if (filter === 'all') {
      Alert.alert(
        'Clear all decision history?',
        'All viewed schemes, eligibility checks, comparisons, and guide logs will be deleted from this device.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Clear All',
            style: 'destructive',
            onPress: () => {
              clearHistory();
              setLastDeleted(null);
            },
          },
        ]
      );
      return;
    }

    const label = TYPE_META[filter]?.label || filter;
    Alert.alert(
      `Clear ${label} history?`,
      `This deletes all saved ${label.toLowerCase()} records from this device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            clearHistoryByType(filter);
            setLastDeleted(null);
          },
        },
      ]
    );
  }, [filter, clearHistory, clearHistoryByType]);

  const toneBg = (tone) => {
    if (tone === 'success') return colors.successLight;
    if (tone === 'warning') return colors.warningLight;
    if (tone === 'info') return colors.infoLight;
    return colors.primaryLight;
  };

  const toneFg = (tone) => {
    if (tone === 'success') return colors.success;
    if (tone === 'warning') return colors.warning;
    if (tone === 'info') return colors.info;
    return colors.primary;
  };

  return (
    <ScreenContainer padded={false}>
      <View
        style={{
          paddingHorizontal: layout.screenPadding,
          paddingTop: spacing.sm,
          paddingBottom: spacing.xs,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        }}
      >
        <FilterChips options={filterOptions} selectedId={filter} onSelect={setFilter} />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: layout.screenPadding,
          paddingBottom: lastDeleted ? 96 : spacing.xxl,
          flexGrow: filtered.length === 0 ? 1 : undefined,
          justifyContent: filtered.length === 0 ? 'center' : undefined,
        }}
        ListHeaderComponent={
          entries.length > 0 ? (
            <Card variant="cream" padding="sm" style={{ marginBottom: spacing.md }}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryCol}>
                  <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                    {counts.view}
                  </Text>
                  <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                    {t.history.viewed}
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryCol}>
                  <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                    {counts.eligibility}
                  </Text>
                  <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                    {t.history.checks}
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryCol}>
                  <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                    {counts.compare}
                  </Text>
                  <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                    {t.history.compares}
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryCol}>
                  <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                    {counts.guide}
                  </Text>
                  <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                    {t.history.guides}
                  </Text>
                </View>
              </View>
            </Card>
          ) : null
        }
        renderItem={({ item }) => {
          const meta = TYPE_META[item.type] || TYPE_META.view;
          return (
            <Card
              variant="elevated"
              padding="sm"
              onPress={() => handleOpenEntry(item)}
              style={{ marginBottom: spacing.sm }}
            >
              <View style={styles.row}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: toneBg(meta.tone), borderRadius: radius.md },
                  ]}
                >
                  <Ionicons name={meta.icon} size={18} color={toneFg(meta.tone)} />
                </View>

                <View style={styles.body}>
                  <Text style={[typography.textVariants.bodyStrong, { color: colors.text }]}>
                    {item.summary || meta.label}
                  </Text>
                  {item.details ? (
                    <Text
                      style={[
                        typography.textVariants.caption,
                        { color: colors.textSecondary, marginTop: 2 },
                      ]}
                    >
                      {item.details}
                    </Text>
                  ) : null}
                  <View style={styles.metaLine}>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                    <Text style={[typography.textVariants.caption, { color: colors.textMuted }]}>
                      {formatRelativeTime(item.timestamp)} · {formatDate(item.timestamp)}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => handleDeleteEntry(item)}
                  hitSlop={10}
                  accessibilityLabel="Delete history entry"
                  style={[
                    styles.deleteBtn,
                    { backgroundColor: colors.creamSoft, borderRadius: radius.full },
                  ]}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.error} />
                </Pressable>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title={filter === 'all' ? t.history.emptyTitle : t.history.emptyFilteredTitle}
            message={t.history.emptyDesc}
            actionLabel={filter !== 'all' ? t.history.all : t.common.browseSchemes}
            onAction={() =>
              filter !== 'all'
                ? setFilter('all')
                : navigation.navigate(ROUTES.MAIN_TABS, { screen: ROUTES.SCHEMES })
            }
          />
        }
        ListFooterComponent={
          filtered.length > 0 ? (
            <Button
              title={
                filter === 'all'
                  ? 'Clear All History'
                  : `Clear ${TYPE_META[filter]?.label || 'Filtered'} History`
              }
              variant="outline"
              icon="trash-outline"
              onPress={confirmClearFiltered}
              fullWidth
              style={{ marginTop: spacing.sm }}
            />
          ) : null
        }
      />

      {lastDeleted ? (
        <View
          style={[
            styles.undoBar,
            {
              backgroundColor: colors.primaryDark,
              borderRadius: radius.md,
              bottom: spacing.md,
              left: layout.screenPadding,
              right: layout.screenPadding,
            },
          ]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.cream} />
          <Text
            style={[typography.textVariants.caption, { color: colors.white, flex: 1 }]}
            numberOfLines={1}
          >
            {t.history.deletedRecord}
          </Text>
          <Button title={t.common.undo} variant="cream" size="sm" onPress={handleUndoDelete} />
          <Pressable onPress={() => setLastDeleted(null)} hitSlop={8}>
            <Ionicons name="close" size={18} color="rgba(250,246,236,0.8)" />
          </Pressable>
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoBar: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
});
