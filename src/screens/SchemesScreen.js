import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CompareTray,
  EmptyState,
  FilterChips,
  SchemeCard,
  ScreenContainer,
  SearchBar,
} from '../components';
import { ROUTES } from '../constants';
import { SCHEME_CATEGORIES, SCHEME_LEVELS, SCHEMES_DATASET_META } from '../data';
import { useCompare, useEligibility, useSavedSchemes, useSchemes, useSettings } from '../hooks';
import { filterSchemes } from '../services';
import { radius, spacing, typography } from '../theme';
import { formatDate } from '../utils';

export function SchemesScreen({ navigation, route }) {
  const { themeColors } = useSettings();
  const { schemes } = useSchemes();
  const { isSaved, toggleSaved } = useSavedSchemes();
  const { compareIds, maxCompare, toggleCompare, clearCompare } = useCompare();
  const { evaluations } = useEligibility();

  const [query, setQuery] = useState(route.params?.initialQuery || '');
  const [category, setCategory] = useState(route.params?.initialCategory || 'all');
  const [level, setLevel] = useState('all');

  useEffect(() => {
    if (route.params?.initialQuery !== undefined) {
      setQuery(route.params.initialQuery);
    }
    if (route.params?.initialCategory !== undefined) {
      setCategory(route.params.initialCategory);
    }
  }, [route.params?.initialQuery, route.params?.initialCategory]);

  const statusById = useMemo(
    () => Object.fromEntries(evaluations.map((item) => [item.scheme.id, item.result.status])),
    [evaluations]
  );

  const filtered = useMemo(
    () => filterSchemes(schemes, { query, category, level }),
    [schemes, query, category, level]
  );

  const handleToggleCompare = (schemeId) => {
    const result = toggleCompare(schemeId);
    if (result === 'full') {
      Alert.alert('Compare limit reached', `You can compare up to ${maxCompare} schemes at once.`);
    }
  };

  return (
    <ScreenContainer padded={false}>
      <View style={styles.headerBlock}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search PM-KISAN, insurance, solar..."
        />

        <FilterChips
          options={SCHEME_CATEGORIES}
          selectedId={category}
          onSelect={setCategory}
          style={styles.chips}
        />

        <View style={styles.subRow}>
          <FilterChips
            options={SCHEME_LEVELS}
            selectedId={level}
            onSelect={setLevel}
          />
          <Pressable
            onPress={() => navigation.navigate(ROUTES.ELIGIBILITY)}
            style={[
              styles.eligPill,
              { backgroundColor: themeColors.primaryLight, borderColor: themeColors.primary },
            ]}
          >
            <Ionicons name="checkmark-circle-outline" size={14} color={themeColors.primary} />
            <Text style={[styles.eligText, { color: themeColors.primary }]}>Match</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          compareIds.length > 0 && styles.listWithTray,
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: themeColors.secondaryLight,
                borderColor: themeColors.border,
                borderWidth: 1,
                borderRadius: radius.md,
                paddingHorizontal: spacing.sm + 2,
                paddingVertical: spacing.xs + 2,
                marginBottom: spacing.sm,
              }}
            >
              <Ionicons name="information-circle-outline" size={16} color={themeColors.secondary} />
              <Text
                style={{
                  flex: 1,
                  fontSize: typography.sizes.xs,
                  color: themeColors.textSecondary,
                }}
              >
                {SCHEMES_DATASET_META.dataLabel} · Reviewed{' '}
                {formatDate(SCHEMES_DATASET_META.lastReviewed)} — verify on official portals.
              </Text>
            </View>
            <Text style={[styles.countText, { color: themeColors.textSecondary }]}>
              {filtered.length} {filtered.length === 1 ? 'scheme' : 'schemes'} found
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <SchemeCard
            scheme={item}
            isSaved={isSaved(item.id)}
            onToggleSave={() => toggleSaved(item.id)}
            inCompare={compareIds.includes(item.id)}
            onToggleCompare={() => handleToggleCompare(item.id)}
            eligibilityStatus={statusById[item.id]}
            onPress={() => navigation.navigate(ROUTES.SCHEME_DETAILS, { schemeId: item.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No matching schemes"
            message="Try clearing your search or switching category filters."
            actionLabel="Reset filters"
            onAction={() => {
              setQuery('');
              setCategory('all');
              setLevel('all');
            }}
          />
        }
      />

      <CompareTray
        count={compareIds.length}
        max={maxCompare}
        onClear={clearCompare}
        onCompare={() => navigation.navigate(ROUTES.COMPARE, { schemeIds: compareIds })}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  chips: {
    marginTop: spacing.xs,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  eligPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  eligText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
  listWithTray: {
    paddingBottom: 92,
  },
  countText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
});
