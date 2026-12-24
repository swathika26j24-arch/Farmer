import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, FilterChips, PrimaryButton, ScreenContainer } from '../components';
import { ROUTES } from '../constants';
import { useHistory, useSettings } from '../hooks';
import { radius, spacing, typography } from '../theme';
import { formatRelativeTime } from '../utils';

const HISTORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'view', label: 'Viewed' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'compare', label: 'Compare' },
  { id: 'guide', label: 'Guides' },
];

const TYPE_META = {
  view: { icon: 'eye-outline', label: 'Viewed' },
  eligibility: { icon: 'checkmark-done-outline', label: 'Eligibility' },
  compare: { icon: 'git-compare-outline', label: 'Compare' },
  guide: { icon: 'list-outline', label: 'Guide' },
};

export function HistoryScreen({ navigation }) {
  const { themeColors } = useSettings();
  const { entries, clearHistory } = useHistory();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.type === filter)),
    [entries, filter]
  );

  const handleOpenEntry = (entry) => {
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
  };

  const confirmClear = () => {
    Alert.alert('Clear history?', 'All activity records on this device will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };

  return (
    <ScreenContainer padded={false}>
      <View style={styles.filterWrap}>
        <FilterChips options={HISTORY_FILTERS} selectedId={filter} onSelect={setFilter} />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, filtered.length === 0 && styles.emptyWrap]}
        renderItem={({ item }) => {
          const meta = TYPE_META[item.type] || TYPE_META.view;
          return (
            <Pressable
              onPress={() => handleOpenEntry(item)}
              style={[
                styles.row,
                { backgroundColor: themeColors.surface, borderColor: themeColors.border },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: themeColors.primaryLight }]}>
                <Ionicons name={meta.icon} size={18} color={themeColors.primary} />
              </View>
              <View style={styles.body}>
                <Text style={[styles.title, { color: themeColors.text }]}>
                  {item.summary || meta.label}
                </Text>
                <Text style={[styles.meta, { color: themeColors.textMuted }]}>
                  {meta.label} · {formatRelativeTime(item.timestamp)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={themeColors.textMuted} />
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title="No activity yet"
            message="Schemes you view, compare, or check for eligibility will appear here."
          />
        }
        ListFooterComponent={
          entries.length > 0 ? (
            <PrimaryButton
              title="Clear History"
              variant="outline"
              icon="trash-outline"
              onPress={confirmClear}
              style={styles.clearBtn}
            />
          ) : null
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterWrap: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  list: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  emptyWrap: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm + 4,
    marginBottom: spacing.sm,
    gap: spacing.sm + 2,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  title: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  meta: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
  clearBtn: {
    marginTop: spacing.sm,
  },
});
